"use client";

import { useRef, useState, useTransition } from "react";
import { updateDates } from "@/app/actions";
import { DateRangePicker } from "@/app/_ui/DateRangePicker";
import { useNotify } from "@/app/_ui/Toast";
import { todayInKorea } from "@/lib/trip";

// 목적지는 고칠 수 없다. 날짜만 고친다.
// "날짜 수정"을 누르면 달력 팝업이 바로 뜬다(2026-12-21, 메이커: "팝업에 그냥 캘린더 나와서 수정하는 것으로").
// 출발일 → 귀국일을 고르면 팝업이 닫히면서 바로 저장하고, 결과는 토스트로 알린다.
export default function EditDates({
  tripId,
  departOn,
  returnOn,
}: {
  tripId: string;
  departOn: string;
  returnOn: string;
}) {
  const picker = useRef<{ open: (from?: string) => void }>(null);
  const [saving, startSaving] = useTransition();
  const notify = useNotify();
  const [depart, setDepart] = useState(departOn);
  const [ret, setRet] = useState(returnOn);

  function save(start: string, end: string) {
    startSaving(async () => {
      const result = await updateDates(tripId, start, end).catch(() => ({
        error: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      }));
      startSaving(() => {
        if (result.error) {
          notify(result.error);
          // 저장하지 못했으면 저장된 날짜로 되돌린다.
          setDepart(departOn);
          setRet(returnOn);
        } else notify("날짜를 수정했습니다.");
      });
    });
  }

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center self-start underline"
        // 누르는 영역을 높이 44px로 키우되, 위아래 음수 여백으로 줄 간격은 그대로 둔다.
        style={{ fontSize: 16, fontWeight: 500, minHeight: 44, margin: "-10px 0" }}
        disabled={saving}
        onClick={() => {
          // 열 때마다 저장된 날짜에서 시작한다. (취소한 값이 남지 않게)
          setDepart(departOn);
          setRet(returnOn);
          picker.current?.open(departOn);
        }}
      >
        {saving ? "저장 중…" : "날짜 수정"}
      </button>
      <DateRangePicker
        ref={picker}
        hideField
        label="여행기간"
        nameStart="depart_on"
        nameEnd="return_on"
        start={depart}
        end={ret}
        onChange={(start, end) => {
          setDepart(start);
          setRet(end);
        }}
        onComplete={save}
        // 저장된 출발일은 지난 날짜여도 그대로 둘 수 있다.
        min={todayInKorea()}
        allow={departOn}
        fieldClass=""
        fieldStyle={{}}
      />
    </>
  );
}
