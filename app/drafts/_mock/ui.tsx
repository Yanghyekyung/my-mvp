import { sub, vars } from "./tokens";

// 시안의 바깥 틀: 글꼴, 토큰, 화면 바탕.
// 화면 폭 상한(640px)은 /drafts/lab과 같은 값이며 design.md 토큰에는 없다.
export function Frame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
      />
      <div style={{ background: "var(--bg)", minHeight: "100vh", ...vars }}>
        <main
          style={{
            fontFamily:
              "'Pretendard Variable', Pretendard, system-ui, sans-serif",
            color: "var(--ink)",
            padding: "var(--section) var(--pad)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--section)",
            maxWidth: 640,
            margin: "0 auto",
          }}
        >
          {children}
        </main>
      </div>
    </>
  );
}

// 배지(라벨): 옅은 주색 바탕 + 진한 글자, 선 없음
export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="text-sm"
      style={{
        background: "var(--primary-soft)",
        color: "var(--primary-strong)",
        fontWeight: 500,
        borderRadius: 8,
        padding: "4px 12px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

// 출처·확인 기준일 (서브텍스트)
export function SourceLine({ source, checkedOn }: { source: string; checkedOn: string }) {
  return (
    <span className="text-sm" style={sub}>
      {source} · 확인 기준일 {checkedOn}
    </span>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="underline"
      style={{ fontWeight: 600 }}
    >
      {children}
    </a>
  );
}
