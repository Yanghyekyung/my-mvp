"use client";

import { useRef, useState } from "react";
import {
  addCustomItem,
  deleteCustomItem,
  renameCustomItem,
  setCustomChecked,
  type CustomItem,
} from "@/app/actions";
import { Icon } from "@/app/_ui/Icon";
import { useNotify } from "@/app/_ui/Toast";
import {
  card,
  disabledButton,
  errorText,
  heading,
  primaryButton,
  primaryButtonClass,
  secondaryButton,
} from "@/app/_ui/tokens";
import {
  checkCustomLabel,
  CUSTOM_LABEL_MAX,
  MAX_CUSTOM_ITEMS,
} from "@/lib/trip";
import { CheckBoxView, useCustomItems, useTripId } from "./Checks";

// "기본 준비물" 묶음: 제목 오른쪽 "추가" 버튼, 고정 준비물 줄(children) 아래에
// 내가 직접 추가한 줄이 이어진다 (docs/slices.md S15).
export default function CustomItems({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const tripId = useTripId();
  const { custom, setCustom, ready } = useCustomItems();
  const notify = useNotify();
  const dialog = useRef<HTMLDialogElement>(null);
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  // 고치는 중인 항목. null이면 새로 추가하는 창이다.
  const [editing, setEditing] = useState<CustomItem | null>(null);

  function open(item: CustomItem | null = null) {
    setEditing(item);
    setLabel(item?.label ?? "");
    setError(null);
    dialog.current?.showModal();
  }

  async function add(event: React.FormEvent) {
    event.preventDefault();
    if (adding) return;
    const trimmed = label.trim();
    const problem =
      checkCustomLabel(trimmed) ??
      (!editing && custom.length >= MAX_CUSTOM_ITEMS
        ? `직접 추가는 ${MAX_CUSTOM_ITEMS}개까지 할 수 있습니다.`
        : null);
    if (problem) return setError(problem);

    setError(null);
    setAdding(true);
    const target = editing;
    const result = await (target
      ? renameCustomItem(target.id, trimmed)
      : addCustomItem(tripId, trimmed)
    ).catch(() => null);
    setAdding(false);
    if (!result || "error" in result)
      return setError(
        result?.error ?? "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      );
    if ("item" in result) {
      const added = result.item;
      setCustom((previous) => [...previous, added]);
    } else {
      const renamed = result.label;
      setCustom((previous) =>
        previous.map((c) =>
          c.id === target?.id ? { ...c, label: renamed } : c,
        ),
      );
    }
    dialog.current?.close();
  }

  async function toggle(item: CustomItem) {
    // 먼저 바꿔 보여 주고, 저장에 실패하면 되돌린다.
    const update = (checked: boolean) =>
      setCustom((previous) =>
        previous.map((c) => (c.id === item.id ? { ...c, checked } : c)),
      );
    update(!item.checked);
    const ok = await setCustomChecked(item.id, !item.checked)
      .then((result) => result.ok)
      .catch(() => false);
    if (!ok) {
      update(item.checked);
      notify("저장하지 못했습니다. 다시 눌러 주세요.");
    }
  }

  async function remove(item: CustomItem) {
    const ok = await deleteCustomItem(item.id)
      .then((result) => result.ok)
      .catch(() => false);
    if (!ok) return notify("지우지 못했습니다. 다시 눌러 주세요.");
    setCustom((previous) => previous.filter((c) => c.id !== item.id));
  }

  return (
    <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
      <div className="flex items-center justify-between" style={{ gap: 8 }}>
        <h2 style={heading}>{name}</h2>
        <button
          type="button"
          disabled={!ready}
          onClick={() => open()}
          style={{
            ...secondaryButton,
            minHeight: 40,
            padding: "7px 15px",
            fontSize: 14,
            opacity: ready ? 1 : 0.5,
          }}
        >
          추가
        </button>
      </div>
      <div
        className="flex flex-col"
        style={{ ...card, paddingTop: 8, paddingBottom: 8 }}
      >
        {children}
        {custom.map((item) => (
          <div
            key={item.id}
            className="flex items-center not-first:border-t"
            style={{ borderColor: "var(--hairline)", gap: 8, padding: "8px 0" }}
          >
            <CheckBoxView
              on={item.checked}
              disabled={!ready}
              label={item.label}
              onToggle={() => toggle(item)}
              className="-m-3"
            />
            <span className="text-base flex-1 break-words">{item.label}</span>
            <button
              type="button"
              aria-label={`${item.label} 수정`}
              onClick={() => open(item)}
              className="flex size-12 shrink-0 cursor-pointer items-center justify-center"
              style={{ color: "var(--muted)", marginRight: -20 }}
            >
              <Icon name="edit" />
            </button>
            <button
              type="button"
              aria-label={`${item.label} 지우기`}
              onClick={() => remove(item)}
              className="flex size-12 shrink-0 cursor-pointer items-center justify-center"
              style={{ color: "var(--muted)", marginRight: -12 }}
            >
              <Icon name="close" />
            </button>
          </div>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="m-auto"
        style={{
          ...card,
          color: "var(--ink)",
          width: "calc(100% - var(--pad) * 2)",
          maxWidth: 360,
        }}
        // 저장하는 중에는 Esc로 닫지 않는다.
        onCancel={(event) => adding && event.preventDefault()}
      >
        <form onSubmit={add} noValidate className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <label className="flex flex-col" style={{ gap: 8 }}>
            <span className="text-base" style={{ fontWeight: 600 }}>
              {editing ? "항목 수정" : "챙길 것 추가"}
            </span>
            <input
              value={label}
              maxLength={CUSTOM_LABEL_MAX}
              autoFocus
              onChange={(event) => setLabel(event.target.value)}
              placeholder="예: 우산"
              aria-label="항목 이름"
              className="w-full rounded-[var(--radius-input)] border border-[color:var(--hairline)] bg-white px-3 py-3.5 text-base text-[color:var(--ink)] outline-none focus:border-[color:var(--ink)] focus:outline-2 focus:-outline-offset-1 focus:outline-[color:var(--ink)]"
              style={{ minHeight: 56 }}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm" style={errorText}>
              {error}
            </p>
          )}
          <div className="flex justify-end" style={{ gap: 8 }}>
            <button
              type="button"
              style={secondaryButton}
              disabled={adding}
              onClick={() => dialog.current?.close()}
            >
              취소
            </button>
            <button
              type="submit"
              className={adding ? "" : primaryButtonClass}
              style={adding ? disabledButton : primaryButton}
              disabled={adding}
            >
              {adding ? "저장 중…" : editing ? "저장" : "추가"}
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
