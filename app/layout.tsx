import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "여행 전 체크리스트",
  description: "해외여행 전에 확인할 것과 챙길 것",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
