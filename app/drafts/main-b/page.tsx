// 메인 시안 B: 내 목록이 먼저. 진행 중인 체크리스트를 바로 보고, 새로 만들 때만 폼을 펼친다.
// 확인용 예시이며 저장하지 않는다. 디자인이 정해지면 지운다.
import { card, title } from "../_mock/tokens";
import { Frame } from "../_mock/ui";
import MockForm from "../_main/MockForm";
import { Account, TextButton, TRIPS, TripRow } from "../_main/ui";

export default function MainB() {
  return (
    <Frame>
      <header className="flex items-start justify-between" style={{ gap: "var(--gap)" }}>
        <div className="flex flex-col" style={{ gap: 8 }}>
          <h1 style={title}>내 체크리스트</h1>
          <Account />
        </div>
        <TextButton>로그아웃</TextButton>
      </header>

      <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
        {TRIPS.map((trip) => (
          <TripRow key={trip.place} {...trip} />
        ))}
      </section>

      {/* 누르면 아래로 폼이 펼쳐진다. 펼친 동안 이 버튼은 보조 버튼이 되어, 핵심 버튼은 폼 안의 "체크리스트 만들기" 하나만 남는다. */}
      <details className="group flex flex-col" style={{ gap: "var(--gap)" }}>
        <summary
          className="cursor-pointer list-none rounded-lg border border-[color:var(--ink)] bg-[var(--ink)] px-5 py-3 text-center text-base font-semibold text-white group-open:bg-white group-open:text-[color:var(--ink)] [&::-webkit-details-marker]:hidden"
        >
          <span className="group-open:hidden">새 체크리스트 만들기</span>
          <span className="hidden group-open:inline">닫기</span>
        </summary>
        <div className="flex flex-col" style={{ ...card, gap: "var(--gap)" }}>
          <h2 style={title}>새 체크리스트</h2>
          <MockForm />
        </div>
      </details>
    </Frame>
  );
}
