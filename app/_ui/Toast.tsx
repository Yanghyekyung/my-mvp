"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const NotifyContext = createContext<(message: string) => void>(() => {});

// 결과 알림은 아래 토스트로 보여 준다 (docs/design.md "토스트").
// 알림을 부른 화면 조각이 사라져도(예: 지운 줄) 토스트는 남도록, 한 단계 위에 둔다.
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <NotifyContext value={notify}>
      {children}
      {toast && (
        // 화면 아래 24px 위, 가운데, 최대 폭 360px, 그림자·점·아이콘 없음
        <div
          role="alert"
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            width: "max-content",
            maxWidth: "min(360px, calc(100% - var(--pad) * 2))",
            background: "var(--ink)",
            color: "#FFFFFF",
            boxShadow: "var(--shadow)",
            fontSize: 16,
            borderRadius: 12,
            padding: "12px 20px",
            zIndex: 2,
          }}
        >
          {toast}
        </div>
      )}
    </NotifyContext>
  );
}

export function useNotify() {
  return useContext(NotifyContext);
}
