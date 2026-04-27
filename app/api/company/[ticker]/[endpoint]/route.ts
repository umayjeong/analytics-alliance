import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const FINNHUB = "https://finnhub.io/api/v1";

const CACHE_TTL: Record<string, number> = {
  quote:           300,
  profile:         86400,
  metrics:         86400,
  news:            1800,
  candle:          3600,
  recommendations: 3600,
  "price-target":  3600,
};

async function ff(url: string, ttl: number) {
  const res = await fetch(url, { next: { revalidate: ttl } });
  if (!res.ok) throw new Error(`Finnhub ${res.status} for ${url}`);
  return res.json();
}

export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string; endpoint: string } }
) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "FINNHUB_API_KEY is not configured." },
      { status: 500 }
    );
  }

  const ticker = params.ticker.toUpperCase();
  const { endpoint } = params;
  const { searchParams } = request.nextUrl;
  const ttl = CACHE_TTL[endpoint] ?? 3600;
  const headers = {
    "Cache-Control": `public, s-maxage=${ttl}, stale-while-revalidate=${ttl * 2}`,
  };

  try {
    let data: unknown;

    switch (endpoint) {
      case "quote":
        data = await ff(`${FINNHUB}/quote?symbol=${ticker}&token=${apiKey}`, ttl);
        break;

      case "profile":
        data = await ff(
          `${FINNHUB}/stock/profile2?symbol=${ticker}&token=${apiKey}`,
          ttl
        );
        break;

      case "metrics":
        data = await ff(
          `${FINNHUB}/stock/metric?symbol=${ticker}&metric=all&token=${apiKey}`,
          ttl
        );
        break;

      case "news": {
        const to = new Date().toISOString().slice(0, 10);
        const from = new Date(Date.now() - 30 * 86400_000)
          .toISOString()
          .slice(0, 10);
        data = await ff(
          `${FINNHUB}/company-news?symbol=${ticker}&from=${from}&to=${to}&token=${apiKey}`,
          ttl
        );
        break;
      }

      case "candle": {
        const resolution = searchParams.get("resolution") ?? "D";
        const from =
          searchParams.get("from") ??
          String(Math.floor(Date.now() / 1000) - 365 * 86400);
        const to =
          searchParams.get("to") ??
          String(Math.floor(Date.now() / 1000));

        // Try Finnhub first; fall back to Yahoo Finance if free tier returns no_data
        let finnhubOk = false;
        try {
          const fh = await ff(
            `${FINNHUB}/stock/candle?symbol=${ticker}&resolution=${resolution}&from=${from}&to=${to}&token=${apiKey}`,
            ttl
          ) as Record<string, unknown>;
          if (fh?.s === "ok") {
            data = fh;
            finnhubOk = true;
          }
        } catch { /* fall through to Yahoo */ }

        if (!finnhubOk) {
          const rangeSeconds = parseInt(to) - parseInt(from);
          let yahooRange = "1y";
          let yahooInterval = "1d";
          if      (rangeSeconds <= 30  * 86400) { yahooRange = "1mo"; yahooInterval = "1d"; }
          else if (rangeSeconds <= 90  * 86400) { yahooRange = "3mo"; yahooInterval = "1d"; }
          else if (rangeSeconds <= 180 * 86400) { yahooRange = "6mo"; yahooInterval = "1d"; }
          else if (rangeSeconds <= 365 * 86400) { yahooRange = "1y";  yahooInterval = "1d"; }
          else if (rangeSeconds <= 5 * 365 * 86400) { yahooRange = "5y"; yahooInterval = "1wk"; }
          else                                  { yahooRange = "max"; yahooInterval = "1mo"; }

          const yRes = await fetch(
            `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=${yahooRange}&interval=${yahooInterval}&includePrePost=false`,
            {
              headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Accept": "application/json",
              },
              next: { revalidate: ttl },
            }
          );

          if (yRes.ok) {
            const yJson = await yRes.json();
            const result = yJson?.chart?.result?.[0];
            if (result?.timestamp?.length) {
              const ts  = result.timestamp as number[];
              const q   = result.indicators.quote[0] as Record<string, (number | null)[]>;
              const idx = ts.reduce<number[]>((acc, _, i) =>
                q.close[i] != null && q.open[i] != null ? [...acc, i] : acc, []);
              data = {
                s: "ok",
                t: idx.map(i => ts[i]),
                o: idx.map(i => q.open[i]),
                h: idx.map(i => q.high[i]),
                l: idx.map(i => q.low[i]),
                c: idx.map(i => q.close[i]),
                v: idx.map(i => q.volume[i] ?? 0),
              };
            } else {
              data = { s: "no_data" };
            }
          } else {
            data = { s: "no_data" };
          }
        }
        break;
      }

      case "recommendations":
        data = await ff(
          `${FINNHUB}/stock/recommendation?symbol=${ticker}&token=${apiKey}`,
          ttl
        );
        break;

      case "price-target":
        data = await ff(
          `${FINNHUB}/stock/price-target?symbol=${ticker}&token=${apiKey}`,
          ttl
        );
        break;

      default:
        return NextResponse.json({ error: "Unknown endpoint" }, { status: 400 });
    }

    return NextResponse.json(data, { headers });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 502, headers }
    );
  }
}
