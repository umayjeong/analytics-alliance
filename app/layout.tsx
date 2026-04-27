import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Analytics Alliance",
    template: "%s | Analytics Alliance",
  },
  description:
    "Student-operated equity and fixed income research from Western Kentucky University. Educational tools for bonds, yield curves, and equity screening.",
  openGraph: {
    title: "Analytics Alliance — Rigorous research. Shared conviction.",
    description:
      "Student-operated equity and fixed income research. Educational tools for bonds, yield curves, and equity screening from WKU.",
    siteName: "Analytics Alliance",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Analytics Alliance — Rigorous research. Shared conviction.",
    description:
      "Student-operated equity and fixed income research from Western Kentucky University.",
  },
};

function ThemeScript() {
  const js = `try{var t=localStorage.getItem('aa-theme');if(t==='dark'||(t===null&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>
        <ThemeScript />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
