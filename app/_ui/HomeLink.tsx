import Link from "next/link";
import { Icon } from "./Icon";

// "처음으로" 대신 쓰는 홈 아이콘 링크(2026-12-21, 메이커 결정). `/`로 간다.
// 눌리는 영역은 44px이고, 안쪽 여백만큼 바깥 여백을 빼서 자리는 아이콘 24px만 차지한다.
export function HomeLink() {
  return (
    <Link
      href="/"
      aria-label="처음으로"
      className="inline-flex items-center justify-center"
      style={{ padding: 10, margin: -10, color: "var(--ink)" }}
    >
      <Icon name="home" />
    </Link>
  );
}
