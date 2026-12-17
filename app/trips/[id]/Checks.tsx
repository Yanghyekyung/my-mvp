"use client";

import { createContext, useContext, useState } from "react";
import { setCheck } from "@/app/actions";
import { ITEM_KEYS } from "@/lib/trip";

type State = {
  tripId: string;
  // null이면 체크 기록을 읽지 못한 것이다.
  checked: ReadonlySet<string> | null;
  set: (itemKey: string, value: boolean) => void;
};

const Context = createContext<State | null>(null);

// 체크 상태를 한곳에 두어, 항목과 "n개 확인"이 같은 값을 본다.
export function Checks({
  tripId,
  initial,
  children,
}: {
  tripId: string;
  initial: string[] | null;
  children: React.ReactNode;
}) {
  const [checked, setChecked] = useState(() => initial && new Set(initial));

  function set(itemKey: string, value: boolean) {
    setChecked((previous) => {
      const next = new Set(previous);
      if (value) next.add(itemKey);
      else next.delete(itemKey);
      return next;
    });
  }

  return <Context value={{ tripId, checked, set }}>{children}</Context>;
}

export function useTripId() {
  return useContext(Context)!.tripId;
}

export function CheckCount() {
  const { checked } = useContext(Context)!;
  if (!checked)
    return (
      <p role="alert" className="text-red-600">
        체크한 기록을 불러오지 못했습니다. 새로고침해 주세요.
      </p>
    );
  return (
    <p className="font-bold">
      {ITEM_KEYS.length}개 중{" "}
      {ITEM_KEYS.filter((key) => checked.has(key)).length}개 확인
    </p>
  );
}

export function ItemCheck({
  itemKey,
  children,
}: {
  itemKey: string;
  children: React.ReactNode;
}) {
  const { tripId, checked, set } = useContext(Context)!;
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function change(value: boolean) {
    // 먼저 바꿔 보여 주고, 저장에 실패하면 되돌린다.
    set(itemKey, value);
    setSaving(true);
    setFailed(false);
    const ok = await setCheck(tripId, itemKey, value)
      .then((result) => result.ok)
      .catch(() => false);
    if (!ok) {
      set(itemKey, !value);
      setFailed(true);
    }
    setSaving(false);
  }

  return (
    <>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          className="size-4 shrink-0"
          checked={checked?.has(itemKey) ?? false}
          disabled={!checked || saving}
          onChange={(event) => change(event.target.checked)}
        />
        <span>{children}</span>
      </label>
      {failed && (
        <span role="alert" className="block text-sm font-normal text-red-600">
          저장하지 못했습니다. 다시 눌러 주세요.
        </span>
      )}
    </>
  );
}
