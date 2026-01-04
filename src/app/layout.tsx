import type { Metadata } from "next";
import { Noto_Sans_KR, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GEO Insight - AI 검색 노출 분석 플랫폼",
  description: "GPT, Gemini, Perplexity 등 5대 AI에서 브랜드 노출 현황을 분석하고 마케팅 전략을 도출하세요. 마케팅 대행사를 위한 GEO 분석 솔루션.",
  keywords: ["GEO", "AI 마케팅", "챗GPT 마케팅", "생성형 AI 검색", "SEO", "브랜드 노출"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <body
        className={`${notoSansKR.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
