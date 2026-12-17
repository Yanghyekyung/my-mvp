"use client";

import { useState, useTransition } from "react";
import { updateDates } from "@/app/actions";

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
        className="self-start rounded border px-3 py-1 text-sm"
        onClick={() => {
          setError(null);
          setEditing(true);
        }}
      >
        날짜 고치기
      </button>
    );

  return (
    <form onSubmit={save} className="flex flex-col gap-2 rounded border p-3">
      <label className="flex flex-col gap-1">
        출발일
        <input
          type="date"
          name="depart_on"
          required
          defaultValue={departOn}
          className="rounded border p-2"
        />
      </label>
      <label className="flex flex-col gap-1">
        귀국일
        <input
          type="date"
          name="return_on"
          required
          defaultValue={returnOn}
          className="rounded border p-2"
        />
      </label>
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          className="rounded border px-4 py-2"
          disabled={saving}
          onClick={() => setEditing(false)}
        >
          취소
        </button>
        <button
          type="submit"
          className="rounded border px-4 py-2 disabled:opacity-50"
          disabled={saving}
        >
          {saving ? "저장 중…" : "저장"}
        </button>
      </div>
    </form>
  );
}
