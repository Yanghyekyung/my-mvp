"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { deleteTrip } from "@/app/actions";
import { useNotify } from "@/app/_ui/Toast";
import {
  card,
  disabledButton,
  primaryButton,
  primaryButtonClass,
  secondaryButton,
  sub,
} from "@/app/_ui/tokens";

export default function DeleteTrip({
  tripId,
  name,
}: {
  tripId: string;
  name: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const notify = useNotify();

  // 다른 화면으로 가면 열어 둔 확인 창을 닫는다.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  async function remove() {
    setDeleting(true);
    const ok = await deleteTrip(tripId)
      .then((result) => result.ok)
      .catch(() => false);
    setDeleting(false);
    if (ok) {
      // 줄이 지워지면 이 컴포넌트도 사라진다. 토스트는 위쪽 ToastProvider가 보여 준다.
      notify("삭제했습니다.");
      return;
    }
    // 토스트가 확인 창 뒤에 가려지지 않도록 창을 닫고 알린다. 다시 누르면 다시 시도할 수 있다.
    dialog.current?.close();
    notify("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }

  return (
    <>
      <button
        type="button"
        className="text-sm underline"
        style={sub}
        aria-label={`${name} 삭제`}
        onClick={() => dialog.current?.showModal()}
      >
        삭제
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
        // 지우는 중에는 Esc로 닫지 않는다.
        onCancel={(event) => deleting && event.preventDefault()}
      >
        <p className="text-base" style={{ fontWeight: 600 }}>
          {name} 준비물 리스트를 삭제할까요?
        </p>
        <p className="text-sm" style={{ ...sub, marginTop: 8 }}>
          체크한 기록도 함께 지워지고 되돌릴 수 없습니다.
        </p>
        <div
          className="flex justify-end"
          style={{ gap: 8, marginTop: "var(--gap)" }}
        >
          <button
            type="button"
            style={secondaryButton}
            disabled={deleting}
            onClick={() => dialog.current?.close()}
          >
            취소
          </button>
          <button
            type="button"
            className={deleting ? "" : primaryButtonClass}
            style={deleting ? disabledButton : primaryButton}
            disabled={deleting}
            onClick={remove}
          >
            {deleting ? "삭제 중…" : "삭제"}
          </button>
        </div>
      </dialog>
    </>
  );
}
