import { NextResponse } from "next/server";
import { UNIVERSE } from "@/data/universe";

export const dynamic = "force-dynamic";

const FINNHUB = "https://finnhub.io/api/v1";

export interface ScreenerRow {
  ticker: string;
  name: string;
  sector: string;
  price: number | null;
  marketCap: number | null;     // billions USD
  peRatio: number | null;
  pbRatio: number | null;
  dividendYield: number | null; // %
  w52ChangePct: number | null;  // %
  beta: number | null;
  roe: number | null;           // %
}

function num(v: unknown): number | null {
  if (typeof v !== "number" || !isFinite(v)) return null;
  return v;
}

function posNum(v: unknown): number | null {
  const n = num(v);
  return n !== null && n > 0 ? n : null;
}

async function fetchOne(
  ticker: string,
  name: string,
  sector: string,
  apiKey: string
): Promise<ScreenerRow> {
  const [metricRes, quoteRes] = await Promise.allSettled([
    fetch(
      `${FINNHUB}/stock/metric?symbol=${ticker}&metric=all&token=${apiKey}`,
      { next: { revalidate: 86400 } }
    ),
    fetch(`${FINNHUB}/quote?symbol=${ticker}&token=${apiKey}`, {
      next: { revalidate: 86400 },
    }),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let m: Record<string, any> = {};
  let price: number | null = null;

  if (metricRes.status === "fulfilled" && metricRes.value.ok) {
    const json = await metricRes.value.json();
    m = json.metric ?? {};
  }
  if (quoteRes.status === "fulfilled" && quoteRes.value.ok) {
    const json = await quoteRes.value.json();
    price = posNum(json.c);
  }

  const mcRaw = m.marketCapitalization;
  const marketCap =
    typeof mcRaw === "number" && mcRaw > 0 ? mcRaw / 1000 : null;

  return {
    ticker,
    name,
    sector,
    price,
    marketCap,
    peRatio:       posNum(m.peNormalizedAnnual) ?? posNum(m.peExclExtraTTM),
    pbRatio:       posNum(m.pbAnnual),
    dividendYield: num(m.dividendYieldIndicatedAnnual),
    w52ChangePct:  num(m["52WeekPriceReturnDaily"]),
    beta:          num(m.beta),
    roe:           num(m.roeRfy) ?? num(m.roeTTM),
  };
}

export async function GET(): Promise<NextResponse> {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "FINNHUB_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  const settled = await Promise.allSettled(
    UNIVERSE.map((s) => fetchOne(s.ticker, s.name, s.sector, apiKey))
  );

  const rows: ScreenerRow[] = settled.map((r, i) =>
    r.status === "fulfilled"
      ? r.value
      : {
          ticker: UNIVERSE[i].ticker,
          name: UNIVERSE[i].name,
          sector: UNIVERSE[i].sector,
          price: null,
          marketCap: null,
          peRatio: null,
          pbRatio: null,
          dividendYield: null,
          w52ChangePct: null,
          beta: null,
          roe: null,
        }
  );

  const anyFailed = settled.some((r) => r.status === "rejected");

  return NextResponse.json(
    { rows, fetchedAt: new Date().toISOString(), partial: anyFailed },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    }
  );
}
