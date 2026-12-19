import { vars } from "./tokens";

// 디자인을 적용한 화면의 바깥 틀: 글꼴, 토큰, 화면 바탕.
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
