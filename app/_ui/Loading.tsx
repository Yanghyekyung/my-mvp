import { sub } from "./tokens";

// 화면을 불러오는 동안 보여 주는 한 줄. 모든 화면이 같은 모양(서브텍스트 색)을 쓴다.
// 읽어 주는 프로그램이 알 수 있게 role="status"를 둔다. (docs/design.md "불러오는 중")
export function Loading({ children = "불러오는 중…" }: { children?: React.ReactNode }) {
  return (
    <p role="status" className="text-base" style={sub}>
      {children}
    </p>
  );
}
