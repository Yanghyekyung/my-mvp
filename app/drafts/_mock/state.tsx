"use client";

import { createContext, useContext, useState } from "react";
import { ALL_COUNT } from "./data";

type Ctx = {
  checked: ReadonlySet<string>;
  toggle: (key: string) => void;
};
const Context = createContext<Ctx | null>(null);

// 시안 안에서만 쓰는 체크 상태다. 저장하지 않는다.
export function Checklist({
  initial,
  children,
}: {
  initial: string[];
  children: React.ReactNode;
}) {
  const [checked, setChecked] = useState<ReadonlySet<string>>(
    () => new Set(initial),
  );
  function toggle(key: string) {
    setChecked((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }
  return <Context value={{ checked, toggle }}>{children}</Context>;
}

function useChecklist() {
  return useContext(Context)!;
}

// 체크 칸 (design.md "체크 칸"): 24px 칸, 40px 후광, 48px 누르는 영역.
// 체크 전은 2px 선만, 체크 후는 주색 바탕 + 검정 체크. 후광은 상태마다 진해진다.
export function CheckBox({
  itemKey,
  label,
  className = "",
}: {
  itemKey: string;
  label: string;
  className?: string;
}) {
  const { checked, toggle } = useChecklist();
  const on = checked.has(itemKey);
  const halo = on
    ? "group-hover:bg-[rgb(0_240_160/0.2)] group-focus-visible:bg-[rgb(0_240_160/0.32)] group-active:bg-[rgb(0_240_160/0.48)]"
    : "group-hover:bg-[rgb(34_34_34/0.08)] group-focus-visible:bg-[rgb(34_34_34/0.12)] group-active:bg-[rgb(34_34_34/0.16)]";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={`${label} 확인`}
      onClick={() => toggle(itemKey)}
      className={`group flex size-12 shrink-0 cursor-pointer items-center justify-center outline-none ${className}`}
    >
      <span
        className={`flex size-10 items-center justify-center rounded-full ${halo}`}
      >
        <span
          className="box-border flex size-6 items-center justify-center rounded-lg"
          style={{
            background: on ? "var(--primary)" : "transparent",
            border: on ? "none" : "2px solid var(--ink-sub)",
          }}
        >
          {on && (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M2.5 7.5l3 3 6-7"
                stroke="#222222"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
      </span>
    </button>
  );
}

// "15개 중 n개 확인" (숫자와 단위는 같은 크기)
export function Count() {
  const { checked } = useChecklist();
  return (
    <p className="text-base">
      {ALL_COUNT}개 중 {checked.size}개 확인
    </p>
  );
}

// 진행 막대: 채움 --ink, 바탕 #E8E8E8, 높이 8px, 모서리 4px
export function ProgressBar() {
  const { checked } = useChecklist();
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={ALL_COUNT}
      aria-valuenow={checked.size}
      style={{
        background: "var(--track)",
        height: 8,
        borderRadius: 4,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          background: "var(--ink)",
          height: "100%",
          width: `${(checked.size / ALL_COUNT) * 100}%`,
          borderRadius: 4,
        }}
      />
    </div>
  );
}
