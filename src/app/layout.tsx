import type { Metadata } from "next";
import Script from "next/script";
import { Gowun_Batang, Cormorant_Garamond } from "next/font/google";
import FloatingQuickDock from "@/components/FloatingQuickDock";
import "./globals.css";

const gowunBatang = Gowun_Batang({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-serif",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-en",
});

export const metadata: Metadata = {
  title: "신세계 메모리얼 파크 — 재단법인 신세계공원 (1971)",
  description:
    "1971년 설립 재단법인 신세계공원. 양주 장흥 정남향의 고요한 숲, 평장묘·봉안묘·수목장·가족묘와 고인의 목소리·유튜브·SNS 기억을 잇는 메모리얼 아카이브.",
  keywords: [
    "신세계공원",
    "신세계메모리얼파크",
    "신세계공원묘지",
    "양주추모공원",
    "평장묘",
    "봉안묘",
    "수목장",
    "음성추모관",
    "디지털유산",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${gowunBatang.variable} ${cormorant.variable}`}>
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="antialiased selection:bg-[#2c3e30] selection:text-[#f4f1ea]">
        {children}
        <FloatingQuickDock />
        <Script
          src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
