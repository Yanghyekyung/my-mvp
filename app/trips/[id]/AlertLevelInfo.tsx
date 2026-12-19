"use client";

import { useLayoutEffect, useRef } from "react";
import { Icon } from "@/app/_ui/Icon";
import { card, secondaryButton, sub } from "@/app/_ui/tokens";

// 외교부 여행경보 단계별 행동요령. 외교부 보도자료(2022-11-29, 여행경보 단계별 행동요령)를
// 2026-12-19에 읽고 옮겼다. 4단계(여행금지)는 아직 싣지 않았다. (docs/slices.md S3)
const LEVELS = [
  {
    name: "1단계 · 여행유의",
    body: "여행 예정자는 여행에 유의하고, 이미 머무는 사람은 신변 안전에 유의하세요.",
  },
  {
    name: "2단계 · 여행자제",
    body: "여행 예정자는 여행을 자제하고, 이미 머무는 사람은 신변 안전에 특별히 유의하세요.",
  },
  {
    name: "3단계 · 출국권고",
    body: "여행 예정자는 여행을 취소하거나 미루고, 이미 머무는 사람은 긴급한 용무가 아니면 출국하세요.",
  },
] as const;

const SOURCE_URL =
  "https://www.mofa.go.kr/www/brd/m_4080/view.do?seq=373071";

// "위험지역" 제목 옆 인포 아이콘. 누르면 경보 단계 설명 창이 열린다.
// summary 안의 button이라 눌러도 카드가 펼쳐지거나 접히지 않는다.
export default function AlertLevelInfo() {
  const dialog = useRef<HTMLDialogElement>(null);

  // 다른 화면으로 가면 열어 둔 창을 닫는다.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="여행경보 단계 설명"
        className="inline-flex items-center justify-center"
        // 아이콘은 20px, 누르는 영역은 44px (위아래·왼쪽 음수 여백으로 줄 모양은 그대로)
        style={{ color: "var(--muted)", margin: -12, padding: 12 }}
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="info" size={20} />
      </button>
      <dialog
        ref={dialog}
        className="m-auto"
        style={{
          ...card,
          color: "var(--ink)",
          width: "calc(100% - var(--pad) * 2)",
          maxWidth: 360,
        }}
        // 바깥쪽(어두운 바탕)을 눌러도 닫는다.
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <p className="text-base" style={{ fontWeight: 600 }}>
          여행경보 단계
        </p>
        <ul
          className="flex flex-col"
          style={{ gap: "var(--gap)", marginTop: "var(--gap)" }}
        >
          {LEVELS.map((level) => (
            <li key={level.name} className="flex flex-col" style={{ gap: 4 }}>
              <p className="text-base" style={{ fontWeight: 600 }}>
                {level.name}
              </p>
              <p className="text-base">{level.body}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm" style={{ ...sub, marginTop: "var(--gap)" }}>
          외교부 · 확인 기준일 2026-12-19 ·{" "}
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            출처
          </a>
        </p>
        <div className="flex justify-end" style={{ marginTop: "var(--gap)" }}>
          <button
            type="button"
            style={secondaryButton}
            onClick={() => dialog.current?.close()}
          >
            닫기
          </button>
        </div>
      </dialog>
    </>
  );
}
