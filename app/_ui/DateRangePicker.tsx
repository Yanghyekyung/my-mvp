"use client";

import { useId, useImperativeHandle, useRef, useState } from "react";
import { Icon } from "@/app/_ui/Icon";
import { sub } from "@/app/_ui/tokens";
import { todayInKorea } from "@/lib/trip";

// 여행기간 고르기 (Airbnb date-picker): 칸 하나를 누르면 화면 가운데에 달력 창이 뜨고 뒤는 --scrim.
// 출발일 → 귀국일 순서로 두 번 누른다. 칸(button) + 보내는 값 둘(hidden input) + 달력 창(dialog)으로 이루어진다.
// 하루 칸은 40px 동그라미. 고른 날은 --ink 바탕 + 흰 글자, 출발~귀국 사이는 --surface-soft 띠로 이어 준다.
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const show = (value: string) => {
  const { y, m, d } = parse(value);
  return `${y}. ${pad(m)}. ${pad(d)}.`;
};
const parse = (value: string) => {
  const [y, m, d] = value.split("-").map(Number);
  return { y, m, d };
};

export function DateRangePicker({
  label,
  nameStart,
  nameEnd,
  start,
  end,
  onChange,
  min,
  allow,
  fieldClass,
  fieldStyle,
  hideField = false,
  onComplete,
  ref,
}: {
  label: string;
  nameStart: string;
  nameEnd: string;
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
  // 이 날짜보다 앞은 고를 수 없다 (allow는 예외로 고를 수 있는 날)
  min?: string;
  allow?: string;
  fieldClass: string;
  fieldStyle: React.CSSProperties;
  // 칸 없이 달력 창만 쓴다. 밖에서 ref.open()으로 연다 (2026-12-21, "날짜 수정"이 달력 팝업으로 바로 열린다)
  hideField?: boolean;
  // 귀국일까지 골라 창이 닫힐 때 부른다
  onComplete?: (start: string, end: string) => void;
  ref?: React.Ref<{ open: (from?: string) => void }>;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const today = todayInKorea();
  // 창을 열면 출발일부터 고른다. 출발일을 고르면 귀국일을 고르는 단계로 넘어간다.
  const [stage, setStage] = useState<"start" | "end">("start");
  const [view, setView] = useState(() => parse(start || min || today));

  function open(from?: string) {
    setStage("start");
    setView({ ...parse(from || start || min || today), d: 1 });
    dialog.current?.showModal();
  }
  useImperativeHandle(ref, () => ({ open }));

  function pick(date: string) {
    if (stage === "start" || date < start) {
      // 출발일을 (다시) 고른다. 귀국일은 비운다.
      onChange(date, "");
      setStage("end");
      return;
    }
    onChange(start, date);
    dialog.current?.close();
    onComplete?.(start, date);
  }

  function move(step: number) {
    const index = view.y * 12 + (view.m - 1) + step;
    setView({ y: Math.floor(index / 12), m: (index % 12) + 1, d: 1 });
  }

  const firstWeekday = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const minMonthIndex = min ? parse(min).y * 12 + parse(min).m - 1 : null;
  const canGoBack =
    minMonthIndex === null || view.y * 12 + view.m - 1 > minMonthIndex;
  const hasRange = start && end && start < end;

  return (
    <div className="flex flex-col" style={{ gap: 8 }}>
      {!hideField && (
        <>
          <label
            htmlFor={id}
            className="text-sm"
            style={{ fontWeight: 500, color: "var(--muted)" }}
          >
            {label}
          </label>
          <input type="hidden" name={nameStart} value={start} />
          <input type="hidden" name={nameEnd} value={end} />
          <button
            id={id}
            type="button"
            aria-haspopup="dialog"
            className={`${fieldClass} relative flex items-center text-left`}
            style={fieldStyle}
            onClick={() => open()}
          >
            <span style={{ color: start ? "var(--ink)" : "var(--muted)" }}>
              {start
                ? `${show(start)} ~${end ? ` ${show(end)}` : ""}`
                : "여행기간을 선택해 주세요."}
            </span>
            <span
              className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2"
              style={{ color: "var(--ink)" }}
            >
              <Icon name="calendar_today" />
            </span>
          </button>
        </>
      )}
      <dialog
        ref={dialog}
        aria-label={`${label} 고르기`}
        className="m-auto"
        style={{
          background: "var(--card)",
          border: "1px solid var(--hairline)",
          borderRadius: "var(--radius-card)",
          boxShadow: "var(--shadow)",
          color: "var(--ink)",
          padding: 0,
          width: "min(330px, calc(100% - var(--pad) * 2))",
        }}
        // 창 바깥(어두운 바탕)을 누르면 닫는다.
        onClick={(event) =>
          event.target === event.currentTarget && dialog.current?.close()
        }
      >
        <div style={{ padding: "var(--pad)" }}>
          <div className="flex items-center justify-between">
            <MonthButton
              label="이전 달"
              icon="chevron_left"
              disabled={!canGoBack}
              onClick={() => move(-1)}
            />
            <p className="text-base" style={{ fontWeight: 600 }} aria-live="polite">
              {view.y}년 {view.m}월
            </p>
            <MonthButton
              label="다음 달"
              icon="chevron_right"
              onClick={() => move(1)}
            />
          </div>
          <p
            className="text-center text-sm"
            style={{ ...sub, marginTop: 8 }}
            aria-live="polite"
          >
            {stage === "start" ? "출발일을 고르세요" : "귀국일을 고르세요"}
          </p>
          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(7, minmax(0, 40px))",
              justifyContent: "center",
              rowGap: 4,
              marginTop: "var(--gap)",
            }}
          >
            {WEEKDAYS.map((weekday) => (
              <span
                key={weekday}
                className="text-center"
                style={{ fontSize: 13, color: "var(--muted)", paddingBottom: 4 }}
              >
                {weekday}
              </span>
            ))}
            {cells.map((day, index) => {
              if (day === null) return <span key={`blank-${index}`} />;
              const date = iso(view.y, view.m, day);
              const selected = date === start || date === end;
              const inRange = hasRange && date > start && date < end;
              const band = !hasRange
                ? undefined
                : date === start
                  ? "linear-gradient(to right, transparent 50%, var(--surface-soft) 50%)"
                  : date === end
                    ? "linear-gradient(to left, transparent 50%, var(--surface-soft) 50%)"
                    : inRange
                      ? "var(--surface-soft)"
                      : undefined;
              const disabled = !!min && date < min && date !== allow;
              return (
                <span key={date} style={{ background: band }}>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`${view.y}년 ${view.m}월 ${day}일`}
                    aria-pressed={selected}
                    onClick={() => pick(date)}
                    className="flex w-full items-center justify-center rounded-full"
                    style={{
                      aspectRatio: "1",
                      fontSize: 14,
                      fontWeight: date === today ? 600 : 400,
                      background: selected ? "var(--ink)" : "transparent",
                      color: selected
                        ? "#FFFFFF"
                        : disabled
                          ? "var(--muted-soft)"
                          : "var(--ink)",
                      cursor: disabled ? "default" : "pointer",
                    }}
                  >
                    {day}
                  </button>
                </span>
              );
            })}
          </div>
          <div className="flex justify-end" style={{ marginTop: "var(--gap)" }}>
            <button
              type="button"
              className="text-sm underline"
              style={sub}
              onClick={() => dialog.current?.close()}
            >
              닫기
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

// 이전·다음 달 버튼 (Airbnb icon-button-circle): --surface-strong 바탕, 32px 동그라미
function MonthButton({
  label,
  icon,
  disabled = false,
  onClick,
}: {
  label: string;
  icon: "chevron_left" | "chevron_right";
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex items-center justify-center rounded-full"
      style={{
        width: 32,
        height: 32,
        background: "var(--surface-strong)",
        color: disabled ? "var(--muted-soft)" : "var(--ink)",
        cursor: disabled ? "default" : "pointer",
      }}
    >
      <Icon name={icon} size={20} />
    </button>
  );
}
