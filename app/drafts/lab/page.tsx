// 디자인을 정하는 중에 보는 임시 화면이다. docs/design.md를 코드에 옮기고 나면 지운다.
const vars = {
  "--primary": "#00f0a0",
  "--ink": "#222222",
  "--bg": "#FFFFFF",
  "--line": "#E0E0E0",
  "--card": "#FFFFFF",
  "--surface": "#F5F5F5",
  "--track": "#E8E8E8",
  "--pad": "24px",
  "--gap": "16px",
  "--section": "48px",
  "--radius-card": "16px",
  "--radius-button": "8px",
  "--primary-soft": "#D9FDF1",
  "--primary-strong": "#007A52",
  "--ink-sub": "#3F3F3F",
  "--ink-active": "#000000",
  "--disabled-bg": "#E8E8E8",
  "--disabled-text": "#9E9E9E",
  "--title": "24px",
} as React.CSSProperties;

const title = { fontSize: "var(--title)" } as const;
const card = {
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
const primaryButton = {
  ...buttonBase,
  background: "var(--ink)",
  color: "#FFFFFF",
} as const;
const secondaryButton = {
  ...buttonBase,
  background: "#FFFFFF",
  color: "var(--ink)",
  border: "1px solid var(--ink)",
} as const;
const badge = {
  background: "var(--primary-soft)",
  color: "var(--primary-strong)",
  borderRadius: 8,
} as const;

function Progress({ done, total }: { done: number; total: number }) {
  return (
    <div
      style={{ background: "var(--track)", height: 8, borderRadius: 4 }}
      role="img"
      aria-label={`${total}개 중 ${done}개 확인`}
    >
      <div
        style={{
          background: "var(--ink)",
          height: 8,
          borderRadius: 4,
          width: `${(done / total) * 100}%`,
        }}
      />
    </div>
  );
}

type Mode = "none" | "name" | "all";

function CheckCard({ label, checked, strike }: { label: string; checked: boolean; strike: Mode }) {
  const faded = checked && strike === "all";
  return (
    <div className="flex flex-col" style={{ ...card, gap: 8 }}>
      <p className="text-sm" style={{ marginBottom: 8, color: "var(--ink-sub)" }}>{label}</p>
      <div
        className="flex items-center"
        style={{
          gap: 12,
        }}
      >
        <span
          aria-hidden
          className="flex items-center justify-center"
          style={{
            width: 24,
            height: 24,
            borderRadius: 8,
            flex: "none",
            boxSizing: "border-box",
            background: checked ? "var(--primary)" : "transparent",
            border: checked ? "none" : "2px solid #3F3F3F",
          }}
        >
          {checked && (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 7.5l3 3 6-7" stroke="#222222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <h3
          className="text-base font-semibold"
          style={{
            textDecoration:
              checked && strike !== "none" ? "line-through" : "none",
            opacity: checked && strike !== "none" ? 0.6 : 1,
          }}
        >
          의약품 반입
        </h3>
      </div>
      <div
        className="flex flex-col"
        style={{ gap: 8, marginTop: 12, opacity: faded ? 0.6 : 1, textDecoration: faded ? "line-through" : "none" }}
      >
        <p style={title} className="font-semibold">
          처방약은 30일분까지
        </p>
        <p className="text-base leading-relaxed">
          처방전 기준 30일분까지, 또는 한 번에 미화 200달러 이하(연 3회 이하)면 별도 허가 없이 가져갈 수 있습니다.
        </p>
      </div>
    </div>
  );
}

type Halo = "none" | "hover" | "focus" | "pressed";

// 구글 머터리얼 방식: 칸 뒤에 40px 동그란 후광(상태 레이어)이 깔리고, 상태마다 진해진다.
const haloAlpha = {
  checked: { hover: 0.2, focus: 0.32, pressed: 0.48 },
  unchecked: { hover: 0.08, focus: 0.12, pressed: 0.16 },
} as const;

function Box({
  checked,
  halo = "none",
  disabled = false,
}: {
  checked: boolean;
  halo?: Halo;
  disabled?: boolean;
}) {
  const alpha =
    halo === "none" ? 0 : haloAlpha[checked ? "checked" : "unchecked"][halo];
  const haloColor = checked ? "0, 240, 160" : "34, 34, 34";
  const fill = checked ? (disabled ? "#9E9E9E" : "var(--primary)") : "transparent";
  const border = checked ? "none" : `2px solid ${disabled ? "#D6D6D6" : "#3F3F3F"}`;
  return (
    <span
      aria-hidden
      className="flex items-center justify-center"
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        flex: "none",
        background: `rgba(${haloColor}, ${alpha})`,
      }}
    >
      <span
        className="flex items-center justify-center"
        style={{ width: 24, height: 24, borderRadius: 8, boxSizing: "border-box", background: fill, border }}
      >
        {checked && (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2.5 7.5l3 3 6-7"
              stroke={disabled ? "#FFFFFF" : "#222222"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
    </span>
  );
}

const boxColumns: { name: string; halo: Halo; disabled?: boolean }[] = [
  { name: "기본", halo: "none" },
  { name: "마우스 올림", halo: "hover" },
  { name: "키보드 포커스", halo: "focus" },
  { name: "누르는 중", halo: "pressed" },
  { name: "비활성", halo: "none", disabled: true },
];

const appStates: { name: string; box: React.ReactNode; note: string }[] = [
  {
    name: "저장 중",
    box: <Box checked disabled />,
    note: "누른 결과를 먼저 보여 주되 비활성(회색), 그동안 다시 누를 수 없음",
  },
  {
    name: "저장 실패",
    box: <Box checked={false} />,
    note: "누르기 전 모습으로 되돌아감 + 아래 토스트 알림",
  },
  {
    name: "불러오지 못함",
    box: <Box checked={false} disabled />,
    note: "비활성(회색), 누를 수 없음, 화면 위에 안내 문구",
  },
];

function Row({
  name,
  date,
  done,
}: {
  name: string;
  date: string;
  done: number;
}) {
  return (
    <div className="flex flex-col" style={{ ...card, gap: 16 }}>
      <div className="flex items-center justify-between">
        <div className="flex flex-col" style={{ gap: 4 }}>
          <span className="text-base font-semibold">{name}</span>
          <span className="text-sm" style={{ color: "var(--ink-sub)" }}>출발일 {date}</span>
        </div>
        <span className="text-base">15개 중 {done}개 확인</span>
      </div>
      <Progress done={done} total={15} />
    </div>
  );
}

export default function Lab() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
      />
      <div style={{ background: "#FFFFFF", minHeight: "100vh" }}>
      <main
        style={{
          ...vars,
          fontFamily:
            "'Pretendard Variable', Pretendard, system-ui, sans-serif",
          color: "var(--ink)",
          background: "var(--bg)",
          padding: "var(--section) 24px",
          display: "flex",
          flexDirection: "column",
          gap: "var(--section)",
          maxWidth: 640,
          margin: "0 auto",
        }}
      >
        <h1 style={title} className="font-semibold">
          디자인 실험실
        </h1>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            버튼
          </h2>
          <div className="grid grid-cols-2" style={{ gap: "var(--gap)" }}>
            {[
              {
                name: "핵심",
                note: "검정 바탕 / 흰 글자 / 8px",
                node: (
                  <button type="button" style={primaryButton}>
                    체크리스트 만들기
                  </button>
                ),
              },
              {
                name: "눌림",
                note: "더 진한 검정 #000000",
                node: (
                  <button
                    type="button"
                    style={{ ...primaryButton, background: "var(--ink-active)" }}
                  >
                    누르는 중
                  </button>
                ),
              },
              {
                name: "비활성",
                note: "연한 회색 #E8E8E8 / 회색 글자 #9E9E9E",
                node: (
                  <button
                    type="button"
                    disabled
                    style={{
                      ...primaryButton,
                      background: "var(--disabled-bg)",
                      color: "var(--disabled-text)",
                    }}
                  >
                    저장 중…
                  </button>
                ),
              },
              {
                name: "보조",
                note: "흰 바탕 / 검정 글자 / 1px 검정 테두리",
                node: (
                  <button type="button" style={secondaryButton}>
                    날짜 고치기
                  </button>
                ),
              },
              {
                name: "텍스트",
                note: "밑줄 있는 검정 글자",
                node: (
                  <button
                    type="button"
                    className="underline"
                    style={{ fontSize: 16, fontWeight: 600, padding: "12px 0" }}
                  >
                    더 보기
                  </button>
                ),
              },
            ].map((v) => (
              <div key={v.name} className="flex flex-col" style={{ ...card, gap: 12 }}>
                <span className="text-base font-semibold">{v.name}</span>
                <div>{v.node}</div>
                <span className="text-sm" style={{ color: "var(--ink-sub)" }}>{v.note}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            카드
          </h2>
          <div className="flex flex-col" style={{ ...card, gap: 8 }}>
            <h3 className="text-base font-semibold">의약품 반입</h3>
            <p style={title} className="font-semibold">
              처방약은 30일분까지
            </p>
            <p className="text-base leading-relaxed">
              처방전 기준 30일분까지, 또는 한 번에 미화 200달러 이하(연 3회
              이하)면 별도 허가 없이 가져갈 수 있습니다.
            </p>
            <div className="flex items-center" style={{ gap: 8 }}>
              <span className="px-3 py-1 text-sm font-medium" style={badge}>
                확인됨
              </span>
              <span className="text-sm" style={{ color: "var(--ink-sub)" }}>
                주베트남 한국대사관 · 확인 기준일 2026-12-19
              </span>
            </div>
          </div>
        </section>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            체크된 항목
          </h2>
          <CheckCard label="체크 전" checked={false} strike="none" />
          <CheckCard label="체크 후: 체크 칸만 주색(#00f0a0) + 검정 체크" checked strike="none" />
        </section>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            체크 칸 상태
          </h2>
          <div className="flex flex-col" style={{ ...card, gap: 20 }}>
            {[true, false].map((checked) => (
              <div key={String(checked)} className="flex flex-col" style={{ gap: 8 }}>
                <span className="text-base font-semibold">
                  {checked ? "체크 후" : "체크 전"}
                </span>
                <div className="flex flex-wrap" style={{ gap: 16 }}>
                  {boxColumns.map((c) => (
                    <div key={c.name} className="flex flex-col items-center" style={{ gap: 4, width: 88 }}>
                      <Box checked={checked} halo={c.halo} disabled={c.disabled} />
                      <span className="text-sm text-center" style={{ color: "var(--ink-sub)" }}>{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-col" style={{ gap: 12 }}>
              <span className="text-base font-semibold">앱에서만 생기는 상태</span>
              {appStates.map((s) => (
                <div key={s.name} className="flex items-center" style={{ gap: 12 }}>
                  {s.box}
                  <div className="flex flex-col" style={{ gap: 2 }}>
                    <span className="text-base font-semibold">{s.name}</span>
                    <span className="text-sm" style={{ color: "var(--ink-sub)" }}>{s.note}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            표 한 줄
          </h2>
          <Row name="베트남 · 다낭" date="2026-12-25" done={3} />
        </section>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            배지
          </h2>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            <span className="px-3 py-1 text-sm font-medium" style={badge}>
              확인됨
            </span>
            <span className="px-3 py-1 text-sm font-medium" style={badge}>
              기준이 불명확함
            </span>
          </div>
        </section>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            아래 토스트
          </h2>
          <div
            className="flex items-end justify-center"
            style={{ ...card, height: 160 }}
          >
            <div
              className="flex items-center px-4 py-3 text-base"
              style={{
                background: "var(--ink)",
                color: "#FFFFFF",
                borderRadius: 12,
                gap: 8,
                maxWidth: 360,
              }}
            >
              저장하지 못했습니다. 잠시 후 다시 시도해 주세요.
            </div>
          </div>
        </section>

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title} className="font-semibold">
            내 체크리스트
          </h2>
          <div
            className="flex flex-col"
            style={{ gap: "var(--gap)" }}
          >
            <div className="flex items-center justify-end">
              <button
                type="button"
                className="px-5 py-3 font-semibold"
                style={primaryButton}
              >
                새로 만들기
              </button>
            </div>
            <Row name="일본 · 도쿄" date="2026-12-20" done={12} />
            <Row name="베트남 · 다낭" date="2026-12-25" done={3} />
            <Row name="프랑스 · 파리" date="2027-03-01" done={0} />
          </div>
        </section>
      </main>
      </div>
    </>
  );
}
