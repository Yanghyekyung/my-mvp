import { BackButton } from "./BackButton";
import { HomeLink } from "./HomeLink";

// 로그인 뒤 화면 맨 위의 공통 헤더(2026-12-21, 메이커: "페이지마다 헤더 넣어줘",
// "좌측에는 < 버튼 우측에는 홈 아이콘", "센터에는 헤더명"):
// 왼쪽에 뒤로 가기 "<", 가운데에 헤더명(화면 이름), 오른쪽에 홈 아이콘(`/`).
// 헤더와 본문 사이 간격은 40px(2026-12-21, 메이커). 소개·로그인 화면에는 두지 않는다. 헤더명은 화면마다 짧게 붙인다(제목 h1과는 따로).
// gap: 헤더와 본문(제목·이미지) 사이 간격(px). 기본 40, 위 header의 간격 8px을 빼고 아래 여백으로 준다.
// name이 없으면 가운데는 비운다(만들기 화면, 2026-12-23 메이커: "삭제").
export function AppHeader({ name, gap = 40 }: { name?: string; gap?: number }) {
  return (
    <nav
      aria-label="바로가기"
      className="grid items-center"
      style={{ gridTemplateColumns: "1fr auto 1fr", marginBottom: gap - 8 }}
    >
      <span className="justify-self-start">
        <BackButton />
      </span>
      <span className="text-base" style={{ fontWeight: 600 }}>
        {name}
      </span>
      <span className="justify-self-end">
        <HomeLink />
      </span>
    </nav>
  );
}
