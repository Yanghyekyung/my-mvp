// docs/design.md의 토큰만 모았다. 시안 A·B가 같이 쓴다. 여기에 없는 색·크기는 쓰지 않는다.
import type { CSSProperties } from "react";

export const vars = {
  "--primary": "#00f0a0",
  "--primary-soft": "#D9FDF1",
  "--primary-strong": "#007A52",
  "--ink": "#222222",
  "--ink-sub": "#3F3F3F",
  "--ink-active": "#000000",
  "--bg": "#FFFFFF",
  "--card": "#FFFFFF",
  "--line": "#E0E0E0",
  "--track": "#E8E8E8",
  "--surface": "#F5F5F5",
  "--disabled-bg": "#E8E8E8",
  "--disabled-text": "#9E9E9E",
  "--pad": "24px",
  "--gap": "16px",
  "--section": "48px",
  "--radius-card": "16px",
  "--radius-button": "8px",
  "--title": "24px",
} as CSSProperties;

export const title = { fontSize: "var(--title)", fontWeight: 600 } as const;

export const card = {
  background: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: "var(--radius-card)",
  padding: "var(--pad)",
} as const;

const buttonBase = {
  borderRadius: "var(--radius-button)",
  padding: "12px 20px",
  fontSize: 16,
  fontWeight: 600,
} as const;

// 핵심 버튼: 검정 바탕 + 흰 글자 (한 화면에 1개)
export const primaryButton = {
  ...buttonBase,
  background: "var(--ink)",
  color: "#FFFFFF",
} as const;

// 보조 버튼: 흰 바탕 + 1px 검정 선
export const secondaryButton = {
  ...buttonBase,
  background: "#FFFFFF",
  color: "var(--ink)",
  border: "1px solid var(--ink)",
} as const;

export const sub = { color: "var(--ink-sub)" } as const;
