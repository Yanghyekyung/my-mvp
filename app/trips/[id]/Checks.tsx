"use client";

import { createContext, useContext, useState } from "react";
import { setCheck, type CustomItem } from "@/app/actions";
import { Icon } from "@/app/_ui/Icon";
import { ToastProvider, useNotify } from "@/app/_ui/Toast";
import { errorText } from "@/app/_ui/tokens";
import { countedKeys } from "@/lib/trip";

type State = {
  tripId: string;
  // null이면 체크 기록을 읽지 못한 것이다.
  checked: ReadonlySet<string> | null;
  set: (itemKey: string, value: boolean) => void;
  // 내가 직접 추가한 항목 (진행 개수에 함께 센다)
  custom: CustomItem[];
  setCustom: React.Dispatch<React.SetStateAction<CustomItem[]>>;
  // 나라 자료가 없어 목록에서 숨긴 항목 (개수에 세지 않는다)
  hidden: readonly string[];
};

const Context = createContext<State | null>(null);

// 체크 상태를 한곳에 두어, 항목과 "n개 준비완료"이 같은 값을 본다.
export function Checks({
  tripId,
  initial,
  initialCustom,
  hidden,
  children,
}: {
  tripId: string;
  initial: string[] | null;
  initialCustom: CustomItem[];
  hidden: readonly string[];
  children: React.ReactNode;
}) {
  const [checked, setChecked] = useState(() => initial && new Set(initial));
  const [custom, setCustom] = useState(initialCustom);
  function set(itemKey: string, value: boolean) {
    setChecked((previous) => {
      const next = new Set(previous);
      if (value) next.add(itemKey);
      else next.delete(itemKey);
      return next;
    });
  }

  return (
    <Context value={{ tripId, checked, set, custom, setCustom, hidden }}>
      <ToastProvider>{children}</ToastProvider>
    </Context>
  );
}

export function useTripId() {
  return useContext(Context)!.tripId;
}

export function useCustomItems() {
  const { custom, setCustom, checked } = useContext(Context)!;
  // 체크 기록을 못 읽었으면 직접 추가한 항목도 막는다 (진행 개수가 틀려 보이지 않게).
  return { custom, setCustom, ready: checked !== null };
}

// "n개 중 n개 준비완료" + 진행 막대 (docs/design.md "진행 막대")
export function CheckProgress() {
  const { checked, custom, hidden } = useContext(Context)!;
  const keys = countedKeys(hidden);
  const total = keys.length + custom.length;
  if (!checked)
    return (
      <p role="alert" className="text-base" style={errorText}>
        체크한 기록을 불러오지 못했습니다. 새로고침해 주세요.
      </p>
    );
  const done =
    keys.filter((key) => checked.has(key)).length +
    custom.filter((item) => item.checked).length;
  return (
    <>
      <p className="text-base">
        {total}개 중 {done}개 준비완료
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        style={{
          background: "var(--hairline-soft)",
          height: 8,
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "var(--ink)",
            height: "100%",
            width: `${(done / total) * 100}%`,
            borderRadius: 4,
          }}
        />
      </div>
    </>
  );
}

// 체크 칸 (docs/design.md "체크 칸"): 24px 칸, 40px 후광, 48px 누르는 영역.
// 체크 전은 2px 선만, 체크 후는 주색 바탕 + 검정 체크. 후광은 상태마다 진해진다.
export function CheckBoxView({
  on,
  disabled,
  label,
  onToggle,
  className = "",
}: {
  on: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
  className?: string;
}) {
  const halo = disabled
    ? ""
    : on
      ? "group-hover:bg-[rgb(0_240_160/0.2)] group-focus-visible:bg-[rgb(0_240_160/0.32)] group-active:bg-[rgb(0_240_160/0.48)]"
      : "group-hover:bg-[rgb(34_34_34/0.08)] group-focus-visible:bg-[rgb(34_34_34/0.12)] group-active:bg-[rgb(34_34_34/0.16)]";

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={`${label} 확인`}
      disabled={disabled}
      onClick={onToggle}
      className={`group flex size-12 shrink-0 items-center justify-center outline-none ${
        disabled ? "cursor-default" : "cursor-pointer"
      } ${className}`}
    >
      <span
        className={`flex size-10 items-center justify-center rounded-full ${halo}`}
      >
        <span
          className="box-border flex size-6 items-center justify-center rounded-lg"
          style={{
            background: on
              ? disabled
                ? "var(--muted-soft)"
                : "var(--primary)"
              : "transparent",
            border: on
              ? "none"
              : `2px solid ${disabled ? "var(--hairline)" : "var(--body)"}`,
          }}
        >
          {on && (
            <span style={{ color: disabled ? "#FFFFFF" : "var(--ink)", display: "flex" }}>
              <Icon name="check" />
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export function ItemCheckBox({
  itemKey,
  label,
  className = "",
}: {
  itemKey: string;
  label: string;
  className?: string;
}) {
  const { tripId, checked, set } = useContext(Context)!;
  const notify = useNotify();
  const [saving, setSaving] = useState(false);

  async function change(value: boolean) {
    // 먼저 바꿔 보여 주고, 저장에 실패하면 되돌린다.
    set(itemKey, value);
    setSaving(true);
    const ok = await setCheck(tripId, itemKey, value)
      .then((result) => result.ok)
      .catch(() => false);
    if (!ok) {
      set(itemKey, !value);
      notify("저장하지 못했습니다. 다시 눌러 주세요.");
    }
    setSaving(false);
  }

  const on = checked?.has(itemKey) ?? false;
  // 저장하는 동안과 기록을 못 읽었을 때는 누를 수 없다 (비활성 모양).
  return (
    <CheckBoxView
      on={on}
      disabled={!checked || saving}
      label={label}
      onToggle={() => change(!on)}
      className={className}
    />
  );
}
