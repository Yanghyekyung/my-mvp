// docs/design.md의 토큰만 모았다. 디자인을 적용한 화면이 함께 쓴다.
// 주색(#00f0a0)과 글꼴(Pretendard)만 이 서비스의 것이고, 나머지는 Airbnb DESIGN.md를 따른다.
// 여기에 없는 색·크기는 쓰지 않는다. (화면 폭 상한 640px만 토큰에 없다.)
import type { CSSProperties } from "react";

export const vars = {
  // 주색: 핵심 버튼 바탕, 체크된 체크 칸 바탕. (Airbnb의 Rausch 자리)
  "--primary": "#00f0a0",
  "--primary-active": "#00D98F",
  "--primary-disabled": "#BFFBE7",
  "--primary-soft": "#D9FDF1",
  "--primary-strong": "#007A52",
  // 글자
  "--ink": "#222222",
  "--body": "#3F3F3F",
  "--muted": "#6A6A6A",
  "--muted-soft": "#929292",
  "--error": "#C13515",
  // 면·선
  "--bg": "#FFFFFF",
  "--card": "#FFFFFF",
  "--surface-soft": "#F7F7F7",
  "--surface-strong": "#F2F2F2",
  "--hairline": "#DDDDDD",
  "--hairline-soft": "#EBEBEB",
  "--border-strong": "#C1C1C1",
  // 여백 (4px 기준)
  "--pad": "24px",
  "--gap": "16px",
  "--section": "64px",
  // 모서리
  "--radius-input": "8px",
  "--radius-button": "8px",
  "--radius-card": "14px",
  // 그림자: 떠 있는 것(토스트·창)에만 쓰는 한 단계
  "--shadow":
    "rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px 0, rgba(0,0,0,0.1) 0 4px 8px 0",
} as CSSProperties;

// 화면 제목(display-xl 28px 700), 섹션 제목(display-sm 20px 600)
export const title = { fontSize: 28, fontWeight: 700, lineHeight: 1.43 } as const;
export const heading = { fontSize: 20, fontWeight: 600, lineHeight: 1.2 } as const;
export const sub = { color: "var(--muted)" } as const;
export const bold = { fontWeight: 600 } as const;
export const errorText = { color: "var(--error)" } as const;

export const card = {
  background: "var(--card)",
  border: "1px solid var(--hairline)",
  borderRadius: "var(--radius-card)",
  padding: "var(--pad)",
} as const;

const buttonBase = {
  borderRadius: "var(--radius-button)",
  padding: "14px 24px",
  minHeight: 48,
  fontSize: 16,
  fontWeight: 500,
  lineHeight: 1.25,
} as const;

// 핵심 버튼: 주색 바탕 + 검정 글자 (한 화면에 1개). 흰 글자는 주색 위에서 읽기 어렵다.
// 누르는 동안 바탕은 --primary-active: className에 primaryButtonClass를 함께 준다.
export const primaryButton = {
  ...buttonBase,
  background: "var(--btn-bg, var(--primary))",
  color: "var(--ink)",
} as const;
export const primaryButtonClass = "active:[--btn-bg:var(--primary-active)]";

// 보조 버튼: 흰 바탕 + 1px 검정 선 (안쪽 여백은 선 두께만큼 줄인다)
export const secondaryButton = {
  ...buttonBase,
  padding: "13px 23px",
  background: "#FFFFFF",
  color: "var(--ink)",
  border: "1px solid var(--ink)",
} as const;

// 비활성 버튼
export const disabledButton = {
  ...buttonBase,
  background: "var(--primary-disabled)",
  color: "var(--muted)",
} as const;
