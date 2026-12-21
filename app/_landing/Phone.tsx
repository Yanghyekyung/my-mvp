"use client";

import { useEffect, useRef, useState } from "react";
import "./landing.css";

// 아이폰 테두리 안에 실제 화면(너비 SCREEN_W)을 작게 넣고, 아래 1/3은 잘라서 위 2/3만 보여 준다.
// 목업은 그림이라 화면 읽기 프로그램이 읽지 않게 aria-hidden + inert이다.
// 화면에 40% 이상 보일 때만 움직인다.
const SCREEN_W = 300; // 화면 안쪽 폭(px)
const LOGICAL_W = 430; // 안에 그리는 화면의 폭 (아이폰 Pro Max 크기)
export const LOGICAL_H = 932;
const BEZEL = 10;
const SCALE = SCREEN_W / LOGICAL_W;
const SCREEN_H = Math.round(LOGICAL_H * SCALE);
const FULL_H = SCREEN_H + BEZEL * 2;
const VISIBLE_H = Math.round((FULL_H * 2) / 3);

export default function Phone({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOn(entry.isIntersecting),
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="phone"
      data-on={on}
      aria-hidden="true"
      inert
      style={{
        width: SCREEN_W + BEZEL * 2,
        height: VISIBLE_H,
        overflow: "hidden",
        flexShrink: 0,
        userSelect: "none",
        pointerEvents: "none",
      }}
    >
      {/* 폰 몸체: 전체 높이로 그리고 바깥(위)에서 아래 1/3을 잘라 낸다 */}
      <div
        style={{
          position: "relative",
          width: SCREEN_W + BEZEL * 2,
          height: FULL_H,
          boxSizing: "border-box",
          border: `${BEZEL}px solid var(--ink)`,
          borderRadius: 44,
          background: "var(--bg)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: LOGICAL_W,
            height: LOGICAL_H,
            transform: `scale(${SCALE})`,
            transformOrigin: "top left",
          }}
        >
          {children}
        </div>
        {/* 상태 표시줄 자리: 스크롤한 내용이 다이내믹 아일랜드 뒤로 비치지 않게 가린다 */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 40,
            background: "var(--bg)",
          }}
        />
        {/* 다이내믹 아일랜드 */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            width: 84,
            height: 22,
            borderRadius: 11,
            background: "var(--ink)",
          }}
        />
      </div>
    </div>
  );
}
