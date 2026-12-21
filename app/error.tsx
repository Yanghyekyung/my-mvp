"use client";

import { useEffect } from "react";
import { Notice } from "./_ui/Notice";
import {
  errorText,
  primaryButton,
  primaryButtonClass,
} from "./_ui/tokens";

// 화면을 그리다 예상하지 못한 오류가 났을 때 (예: 준비물 리스트를 읽지 못함).
// Next 기본의 영어 오류 화면 대신 다른 화면과 같은 모양으로 알린다.
export default function ErrorScreen({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Notice
      heading="불러오지 못했습니다"
      action={
        <button
          type="button"
          onClick={() => retry()}
          className={primaryButtonClass}
          style={primaryButton}
        >
          다시 시도
        </button>
      }
    >
      <p role="alert" style={errorText}>
        문제가 생겨 화면을 보여 드리지 못했습니다. 잠시 후 다시 시도해 주세요.
      </p>
    </Notice>
  );
}
