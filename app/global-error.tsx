"use client";

import { useEffect } from "react";
import "./globals.css";
import { Notice } from "./_ui/Notice";
import {
  errorText,
  primaryButton,
  primaryButtonClass,
} from "./_ui/tokens";

// 맨 바깥 틀(layout)에서 난 오류. 이 화면은 자기 html·body를 가져야 하고 layout의 globals.css를
// 받지 못해서 여기서 다시 불러온다. 그래서 error.tsx와 같은 모양이 나온다.
export default function GlobalError({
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
    <html lang="ko">
      <body style={{ margin: 0 }}>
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
      </body>
    </html>
  );
}
