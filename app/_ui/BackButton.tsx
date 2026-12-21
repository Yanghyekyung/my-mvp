"use client";

import { useRouter } from "next/navigation";
import { Icon } from "./Icon";

// 헤더 왼쪽 "<" 버튼: 바로 전 화면으로 돌아간다(2026-12-21, 메이커 결정).
// 돌아갈 화면이 없으면(새 탭으로 열었을 때 등) 처음(`/`)으로 간다.
// 눌리는 영역은 44px이고, 안쪽 여백만큼 바깥 여백을 빼서 자리는 아이콘 24px만 차지한다.
export function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="뒤로"
      className="inline-flex items-center justify-center"
      style={{ padding: 10, margin: -10, color: "var(--ink)" }}
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push("/");
      }}
    >
      <Icon name="chevron_left" />
    </button>
  );
}
