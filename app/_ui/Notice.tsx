import Link from "next/link";
import { Frame } from "./Frame";
import { sub, title } from "./tokens";

// 안내 화면의 내용: 오류·없는 주소처럼 "여기서 할 수 있는 게 없는" 화면의 공통 모양.
// 위에 텍스트 링크 "처음으로" → 제목 → 본문 → (있으면) 핵심 버튼 1개. (docs/design.md "안내 화면")
// 이미 Frame 안에 있는 화면은 이것만 쓰고, 화면 전체이면 아래 Notice를 쓴다.
export function NoticeBody({
  heading,
  children,
  action,
  back = true,
}: {
  heading: string;
  children?: React.ReactNode;
  // 핵심 버튼 같은 행동 (한 화면에 1개)
  action?: React.ReactNode;
  // 로그인 전 화면에서는 "처음으로"가 필요 없다
  back?: boolean;
}) {
  return (
    <>
      <header className="flex flex-col" style={{ gap: 8 }}>
        {back && (
          <Link href="/" className="text-sm underline" style={sub}>
            처음으로
          </Link>
        )}
        <h1 style={title}>{heading}</h1>
        {children && <div className="text-base">{children}</div>}
      </header>
      {action}
    </>
  );
}

export function Notice(props: React.ComponentProps<typeof NoticeBody>) {
  return (
    <Frame>
      <NoticeBody {...props} />
    </Frame>
  );
}
