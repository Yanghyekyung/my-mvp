import { card, title } from "../_mock/tokens";
import { Frame } from "../_mock/ui";
import MockForm from "./MockForm";
import { Account, TextButton } from "./ui";

// 체크리스트가 하나도 없는 사람이 보는 메인 화면 (시안 B, 폼은 처음부터 펼침). 확인용, 저장하지 않는다.
export default function Empty() {
  return (
    <Frame>
      <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
        <h1 style={title}>내 체크리스트</h1>
        <p className="text-base">
          아직 만든 체크리스트가 없어요. 첫 체크리스트를 만들어 보세요. 목적지와 날짜를 정하면 위험지역·날씨·입국 절차·준비물이 한 곳에 모입니다.
        </p>
      </section>

      <details open className="group flex flex-col" style={{ gap: "var(--gap)" }}>
        <summary className="cursor-pointer list-none rounded-lg border border-[color:var(--ink)] bg-[var(--ink)] px-5 py-3 text-center text-base font-semibold text-white group-open:bg-white group-open:text-[color:var(--ink)] [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">새 체크리스트 만들기</span>
          <span className="hidden group-open:inline">닫기</span>
        </summary>
        <div style={card}>
          <MockForm />
        </div>
      </details>

      <footer className="flex items-center justify-between" style={{ gap: "var(--gap)" }}>
        <Account />
        <TextButton>로그아웃</TextButton>
      </footer>
    </Frame>
  );
}
