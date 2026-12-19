"use client";

import { useState, useTransition } from "react";
import { updateDates } from "@/app/actions";
import { DateRangePicker } from "@/app/_ui/DateRangePicker";
import { todayInKorea } from "@/lib/trip";
import { disabledButton, errorText, secondaryButton } from "@/app/_ui/tokens";

// 입력 칸: TripForm과 같은 모양 (Airbnb text-input)
const inputClass =
  "w-full rounded-[var(--radius-input)] border border-[color:var(--hairline)] bg-white px-3 py-3.5 text-base text-[color:var(--ink)] outline-none focus:border-[color:var(--ink)] focus:outline-2 focus:-outline-offset-1 focus:outline-[color:var(--ink)]";
const input = { minHeight: 56 } as const;

// 목적지는 고칠 수 없다. 날짜만 고친다.
export default function EditDates({
  tripId,
  departOn,
  returnOn,
}: {
  tripId: string;
  departOn: string;
  returnOn: string;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [depart, setDepart] = useState(departOn);
  const [ret, setRet] = useState(returnOn);

  function save(event: React.FormEvent<HTMLFormElement>) {
    // action을 쓰면 오류가 났을 때 입력값이 지워진다.
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(null);
    startSaving(async () => {
      const result = await updateDates(
        tripId,
        String(data.get("depart_on")),
        String(data.get("return_on")),
      ).catch(() => ({
        error: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      }));
      // await 뒤의 변경도 전환에 넣어야, 새 날짜가 그려질 때 함께 닫힌다.
      startSaving(() => {
        if (result.error) setError(result.error);
        else setEditing(false);
      });
    });
  }

  if (!editing)
    return (
      <button
        type="button"
        className="inline-flex items-center self-start underline"
        // 누르는 영역을 높이 44px로 키우되, 위아래 음수 여백으로 줄 간격은 그대로 둔다.
        style={{ fontSize: 16, fontWeight: 500, minHeight: 44, margin: "-10px 0" }}
        onClick={() => {
          setError(null);
          // 열 때마다 저장된 날짜에서 시작한다. (취소한 값이 남지 않게)
          setDepart(departOn);
          setRet(returnOn);
          setEditing(true);
        }}
      >
        날짜 수정
      </button>
    );

  return (
    <form onSubmit={save} className="flex flex-col" style={{ gap: "var(--gap)" }}>
      <DateRangePicker
        label="여행기간"
        nameStart="depart_on"
        nameEnd="return_on"
        start={depart}
        end={ret}
        onChange={(start, end) => {
          setDepart(start);
          setRet(end);
        }}
        // 저장된 출발일은 지난 날짜여도 그대로 둘 수 있다.
        min={todayInKorea()}
        allow={departOn}
        fieldClass={inputClass}
        fieldStyle={input}
      />
      {error && (
        <p role="alert" className="text-base" style={errorText}>
          {error}
        </p>
      )}
      <div className="flex items-center justify-end" style={{ gap: "var(--gap)" }}>
        <button
          type="button"
          className="underline"
          style={{ fontSize: 16, fontWeight: 500 }}
          disabled={saving}
          onClick={() => setEditing(false)}
        >
          취소
        </button>
        <button
          type="submit"
          style={saving ? disabledButton : secondaryButton}
          disabled={saving}
        >
          {saving ? "저장 중…" : "저장"}
        </button>
      </div>
    </form>
  );
}
