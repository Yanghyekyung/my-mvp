// 메인 시안 A: 만들기가 먼저. 맨 위에서 바로 새 체크리스트를 만들고, 내 목록은 아래에 둔다.
// 확인용 예시이며 저장하지 않는다. 디자인이 정해지면 지운다.
import Link from "next/link";
import { card, title } from "../_mock/tokens";
import { Frame } from "../_mock/ui";
import MockForm from "../_main/MockForm";
import { Account, TextButton, TRIPS, TripRow } from "../_main/ui";

export default function MainA() {
  return (
    <Frame>
      <header className="flex flex-col" style={{ gap: 8 }}>
        <h1 style={title}>여행 전 체크리스트</h1>
        <p className="text-base">
          목적지와 날짜를 정하면 위험지역·날씨·입국 절차·준비물이 한 곳에 모입니다.
        </p>
      </header>

      <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
        <div style={card}>
          <MockForm />
        </div>
      </section>

      <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
        <div className="flex items-center justify-between">
          <h2 style={title}>내 체크리스트</h2>
          <Link href="/trips" className="underline" style={{ fontWeight: 600 }}>
            모두 보기
          </Link>
        </div>
        {TRIPS.map((trip) => (
          <TripRow key={trip.place} {...trip} />
        ))}
      </section>

      <footer className="flex items-center justify-between" style={{ gap: "var(--gap)" }}>
        <Account />
        <TextButton>로그아웃</TextButton>
      </footer>
    </Frame>
  );
}
