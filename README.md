# Analytics Alliance

Analytics Alliance — a finance dashboard and research firm website built for WKU Securities Analysis and Portfolio Management.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 3 |
| Icons | Lucide React |
| Content | Markdown via gray-matter + remark |
| Market Data | Finnhub API |
| Macro Data | FRED API (St. Louis Fed) |
| Deployment | Vercel |

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Add environment variables (see below)
cp .env.example .env.local
# Edit .env.local and fill in your API keys

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

Create a `.env.local` file at the project root with the following variables:

| Variable | Description | Where to get it |
|---|---|---|
| `FRED_API_KEY` | FRED (Federal Reserve Economic Data) API key | [fred.stlouisfed.org/docs/api/api_key.html](https://fred.stlouisfed.org/docs/api/api_key.html) |
| `FINNHUB_API_KEY` | Finnhub stock market data API key | [finnhub.io/dashboard](https://finnhub.io/dashboard) |

Both APIs offer free tiers sufficient for development and low-traffic production use.

---

## Features

**Marketing Site**
- Home — firm overview, stats, and team introduction
- About — team member profiles with bios and roles
- Philosophy — investment philosophy across five pillars
- Commentary — Markdown-based market research posts with category filtering
- Contact — contact form

**Analytics Dashboard** (`/dashboard`)
- Market Overview — live equity indices, Treasury yields, sector performance heatmap, fear & greed indicator, and macroeconomic data feeds
- Stock Screener — filterable, sortable table across 50 large-cap S&P 500 stocks with pre-built screens and CSV export
- Company Profile — per-ticker page with price chart, key metrics, analyst consensus, price targets, and recent news
- Bond Price Calculator — price a bond given coupon, maturity, and YTM
- YTM Solver — Newton-Raphson iterative solver for yield to maturity
- Duration & Convexity — Macaulay duration, modified duration, and convexity analytics
- Spot Rates — bootstrapped spot curve from Treasury par yields via FRED
- Forward Rates — implied forward rates derived from the spot curve
- Yield Curve — interactive chart of the current Treasury yield curve with historical comparison

---

## Credits

Built by the WKU Securities Analysis and Portfolio Management team:

- Naomi — Equity Research & Portfolio Management
- Kalee — Data Analytics
- Oo Meh — Financial Analysis
