export interface Stock {
  ticker: string;
  name: string;
  sector: string;
}

export const UNIVERSE: Stock[] = [
  // Technology (9)
  { ticker: "AAPL",  name: "Apple Inc.",                   sector: "Technology" },
  { ticker: "MSFT",  name: "Microsoft Corp.",              sector: "Technology" },
  { ticker: "NVDA",  name: "NVIDIA Corp.",                 sector: "Technology" },
  { ticker: "AVGO",  name: "Broadcom Inc.",                sector: "Technology" },
  { ticker: "ORCL",  name: "Oracle Corp.",                 sector: "Technology" },
  { ticker: "CSCO",  name: "Cisco Systems Inc.",           sector: "Technology" },
  { ticker: "IBM",   name: "IBM Corp.",                    sector: "Technology" },
  { ticker: "CRM",   name: "Salesforce Inc.",              sector: "Technology" },
  { ticker: "AMD",   name: "Advanced Micro Devices Inc.",  sector: "Technology" },
  // Communication Services (4)
  { ticker: "GOOGL", name: "Alphabet Inc.",                sector: "Communication Services" },
  { ticker: "META",  name: "Meta Platforms Inc.",          sector: "Communication Services" },
  { ticker: "NFLX",  name: "Netflix Inc.",                 sector: "Communication Services" },
  { ticker: "DIS",   name: "The Walt Disney Co.",          sector: "Communication Services" },
  // Healthcare (8)
  { ticker: "JNJ",   name: "Johnson & Johnson",            sector: "Healthcare" },
  { ticker: "LLY",   name: "Eli Lilly and Co.",            sector: "Healthcare" },
  { ticker: "UNH",   name: "UnitedHealth Group Inc.",      sector: "Healthcare" },
  { ticker: "ABBV",  name: "AbbVie Inc.",                  sector: "Healthcare" },
  { ticker: "PFE",   name: "Pfizer Inc.",                  sector: "Healthcare" },
  { ticker: "MRK",   name: "Merck & Co. Inc.",             sector: "Healthcare" },
  { ticker: "TMO",   name: "Thermo Fisher Scientific Inc.", sector: "Healthcare" },
  { ticker: "ABT",   name: "Abbott Laboratories",          sector: "Healthcare" },
  // Financials (8)
  { ticker: "JPM",   name: "JPMorgan Chase & Co.",         sector: "Financials" },
  { ticker: "BAC",   name: "Bank of America Corp.",        sector: "Financials" },
  { ticker: "WFC",   name: "Wells Fargo & Co.",            sector: "Financials" },
  { ticker: "GS",    name: "Goldman Sachs Group Inc.",     sector: "Financials" },
  { ticker: "MS",    name: "Morgan Stanley",               sector: "Financials" },
  { ticker: "V",     name: "Visa Inc.",                    sector: "Financials" },
  { ticker: "MA",    name: "Mastercard Inc.",              sector: "Financials" },
  { ticker: "BLK",   name: "BlackRock Inc.",               sector: "Financials" },
  // Consumer Discretionary (5)
  { ticker: "AMZN",  name: "Amazon.com Inc.",              sector: "Consumer Discretionary" },
  { ticker: "HD",    name: "Home Depot Inc.",              sector: "Consumer Discretionary" },
  { ticker: "MCD",   name: "McDonald's Corp.",             sector: "Consumer Discretionary" },
  { ticker: "NKE",   name: "Nike Inc.",                    sector: "Consumer Discretionary" },
  { ticker: "SBUX",  name: "Starbucks Corp.",              sector: "Consumer Discretionary" },
  // Consumer Staples (5)
  { ticker: "WMT",   name: "Walmart Inc.",                 sector: "Consumer Staples" },
  { ticker: "COST",  name: "Costco Wholesale Corp.",       sector: "Consumer Staples" },
  { ticker: "PG",    name: "Procter & Gamble Co.",         sector: "Consumer Staples" },
  { ticker: "KO",    name: "Coca-Cola Co.",                sector: "Consumer Staples" },
  { ticker: "PEP",   name: "PepsiCo Inc.",                 sector: "Consumer Staples" },
  // Energy (3)
  { ticker: "XOM",   name: "Exxon Mobil Corp.",            sector: "Energy" },
  { ticker: "CVX",   name: "Chevron Corp.",                sector: "Energy" },
  { ticker: "COP",   name: "ConocoPhillips",               sector: "Energy" },
  // Industrials (4)
  { ticker: "CAT",   name: "Caterpillar Inc.",             sector: "Industrials" },
  { ticker: "BA",    name: "Boeing Co.",                   sector: "Industrials" },
  { ticker: "HON",   name: "Honeywell International Inc.", sector: "Industrials" },
  { ticker: "UPS",   name: "United Parcel Service Inc.",   sector: "Industrials" },
  // Utilities (2)
  { ticker: "NEE",   name: "NextEra Energy Inc.",          sector: "Utilities" },
  { ticker: "DUK",   name: "Duke Energy Corp.",            sector: "Utilities" },
  // Materials (1)
  { ticker: "LIN",   name: "Linde plc",                    sector: "Materials" },
  // Real Estate (1)
  { ticker: "PLD",   name: "Prologis Inc.",                sector: "Real Estate" },
];
