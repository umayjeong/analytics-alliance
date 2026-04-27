import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/* ── Series metadata ─────────────────────────────────────────── */

const SERIES = [
  { id: "DGS1MO", label: "1M",  years: 1 / 12  },
  { id: "DGS3MO", label: "3M",  years: 3 / 12  },
  { id: "DGS6MO", label: "6M",  years: 6 / 12  },
  { id: "DGS1",   label: "1Y",  years: 1        },
  { id: "DGS2",   label: "2Y",  years: 2        },
  { id: "DGS3",   label: "3Y",  years: 3        },
  { id: "DGS5",   label: "5Y",  years: 5        },
  { id: "DGS7",   label: "7Y",  years: 7        },
  { id: "DGS10",  label: "10Y", years: 10       },
  { id: "DGS20",  label: "20Y", years: 20       },
  { id: "DGS30",  label: "30Y", years: 30       },
] as const;

/* ── Types ───────────────────────────────────────────────────── */

interface FredObservation {
  date:  string;
  value: string; // numeric string, or "." for missing
}

interface FredResponse {
  observations?:  FredObservation[];
  error_message?: string;
}

/* ── Helpers ─────────────────────────────────────────────────── */

function toPercent(v: string): number | null {
  if (!v || v.trim() === ".") return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

function offsetDate(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function fredFetch(
  seriesId: string,
  start: string,
  end: string,
  apiKey: string,
  extra: Record<string, string> = {}
): Promise<FredObservation[]> {
  const params = new URLSearchParams({
    series_id:         seriesId,
    observation_start: start,
    observation_end:   end,
    api_key:           apiKey,
    file_type:         "json",
    sort_order:        "desc",
    ...extra,
  });
  const res = await fetch(
    `https://api.stlouisfed.org/fred/series/observations?${params}`,
    { next: { revalidate: 3600 } }   // cache FRED responses for 1 h
  );
  if (!res.ok) throw new Error(`FRED HTTP ${res.status} for ${seriesId}`);
  const json: FredResponse = await res.json();
  if (json.error_message) throw new Error(json.error_message);
  return json.observations ?? [];
}

/* ── Route handler ───────────────────────────────────────────── */

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const mode      = searchParams.get("mode");
  const dateParam = searchParams.get("date");

  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "FRED_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  // Default end-date to today (UTC date is fine for FRED)
  const endDate = dateParam ?? new Date().toISOString().slice(0, 10);

  const headers = {
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
  };

  /* ── Spread-history mode ───────────────────────────────────── */
  if (mode === "spread_history") {
    const histStart = offsetDate(endDate, -365 * 5 - 2); // ~5 years back

    try {
      const [obs10, obs2] = await Promise.all([
        fredFetch("DGS10", histStart, endDate, apiKey, {
          frequency: "m", aggregation_method: "avg",
        }),
        fredFetch("DGS2",  histStart, endDate, apiKey, {
          frequency: "m", aggregation_method: "avg",
        }),
      ]);

      const map2: Record<string, number | null> = {};
      for (const o of obs2) map2[o.date] = toPercent(o.value);

      const spread = obs10
        .map((o) => {
          const v10 = toPercent(o.value);
          const v2  = map2[o.date] ?? null;
          return {
            date:   o.date,
            rate10: v10,
            rate2:  v2,
            spread: v10 !== null && v2 !== null
              ? parseFloat((v10 - v2).toFixed(4))
              : null,
          };
        })
        .filter((r) => r.spread !== null)
        .reverse(); // oldest → newest

      return NextResponse.json({ spread }, { headers });
    } catch (err) {
      return NextResponse.json(
        { error: (err as Error).message, spread: [] },
        { status: 502, headers }
      );
    }
  }

  /* ── Single-date yield curve mode ─────────────────────────── */
  // Look back up to 7 days so weekends/holidays resolve to the nearest
  // prior trading session automatically.
  const startDate = offsetDate(endDate, -7);

  try {
    const results = await Promise.all(
      SERIES.map(async (s) => {
        const obs = await fredFetch(s.id, startDate, endDate, apiKey, { limit: "1" });
        const latest = obs[0]; // sort_order=desc → most recent first
        return {
          seriesId: s.id,
          label:    s.label,
          years:    s.years,
          value:    latest ? toPercent(latest.value) : null,
          date:     latest?.date ?? null,
        };
      })
    );

    // Report the most recent date that actually had data
    const actualDate =
      results
        .flatMap((r) => (r.date ? [r.date] : []))
        .sort()
        .at(-1) ?? endDate;

    const hasAnyData = results.some((r) => r.value !== null);
    if (!hasAnyData) {
      return NextResponse.json(
        {
          error:   "No Treasury data found for this date. FRED may not have published data yet, or the market was closed.",
          date:    endDate,
          yields:  results,
        },
        { status: 404, headers }
      );
    }

    return NextResponse.json({ date: actualDate, yields: results }, { headers });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 502, headers }
    );
  }
}
