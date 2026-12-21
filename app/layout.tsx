import type { Metadata } from "next";
import "./globals.css";

// 공유 미리보기 이미지 같은 주소를 절대 주소로 만드는 기준. 배포(Vercel)에서는 서비스 주소를 따른다.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "여행 전 준비물 리스트",
  description: "해외여행 전에 확인할 것과 챙길 것",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
