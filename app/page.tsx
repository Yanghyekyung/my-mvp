import type { Metadata } from "next";
import Landing from "./_landing/Landing";

// 로그아웃한 사람이 `/`를 열면 보이는 랜딩. 로그인 없이 열린다 (proxy.ts의 PUBLIC_PATHS).
// 로그인한 사람의 `/`는 proxy.ts가 app/home/page.tsx(메인)로 넘긴다.
const description =
  "한국 여권으로 해외여행을 직접 준비하는 사람을 위한 준비물 리스트예요. 목적지와 날짜만 정하면 여행경보·날씨·입국 절차·준비물이 출처와 함께 모여요.";

export const metadata: Metadata = {
  title: "여행 전 준비물 기록하기 | 출처와 기준일이 붙은 해외여행 준비",
  description,
  // 링크를 공유할 때 보이는 제목·설명·이미지 (public/og.jpg, 1200×630)
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "여행 전 준비물 리스트",
    title: "여행 전 준비물 기록하기",
    description,
    url: "/",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "여행 전 준비물 리스트: 나라와 날짜를 정하면 여행경보·날씨·입국 절차·준비물이 한 리스트로 모여요",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "여행 전 준비물 기록하기",
    description,
    images: ["/og.jpg"],
  },
};

export default function RootPage() {
  return <Landing />;
}
