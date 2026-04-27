import CompanyProfile from "@/components/dashboard/company/CompanyProfile";

interface Props {
  params: { ticker: string };
}

export function generateMetadata({ params }: Props) {
  const ticker = params.ticker.toUpperCase();
  return {
    title: `${ticker} | Company Profile | Analytics Alliance Dashboard`,
    description: `Live price, fundamentals, analyst consensus, and news for ${ticker}.`,
  };
}

export default function CompanyPage({ params }: Props) {
  return <CompanyProfile ticker={params.ticker.toUpperCase()} />;
}
