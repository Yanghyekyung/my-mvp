"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { deleteTrip } from "@/app/actions";

export default function DeleteTrip({
  tripId,
  name,
}: {
  tripId: string;
  name: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  // 다른 화면으로 가면 열어 둔 확인 창을 닫는다.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  async function remove() {
    setDeleting(true);
    setFailed(false);
    const ok = await deleteTrip(tripId)
      .then((result) => result.ok)
      .catch(() => false);
    if (!ok) setFailed(true);
    setDeleting(false);
  }

  return (
    <>
      <button
        type="button"
        className="rounded border px-3 text-sm"
        aria-label={`${name} 삭제`}
        onClick={() => {
          setFailed(false);
          dialog.current?.showModal();
        }}
      >
        삭제
      </button>
      <dialog
        ref={dialog}
        className="m-auto w-full max-w-xs rounded border p-4"
        // 지우는 중에는 Esc로 닫지 않는다.
        onCancel={(event) => deleting && event.preventDefault()}
      >
        <p className="font-bold">{name} 체크리스트를 삭제할까요?</p>
        <p className="mt-2 text-sm">
          체크한 기록도 함께 지워지고 되돌릴 수 없습니다.
        </p>
        {failed && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="rounded border px-4 py-2"
            disabled={deleting}
            onClick={() => dialog.current?.close()}
          >
            취소
          </button>
          <button
            type="button"
            className="rounded border border-red-600 px-4 py-2 text-red-600 disabled:opacity-50"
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
