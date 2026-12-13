"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "redirecting" | "failed";

export function LoginButton({ failed }: { failed: boolean }) {
  const [status, setStatus] = useState<Status>(failed ? "failed" : "idle");

  // 구글 화면에서 "뒤로"를 눌러 돌아오면 버튼을 다시 누를 수 있게 한다.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setStatus("idle");
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function signIn() {
    setStatus("redirecting");
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setStatus("failed");
  }

  return (
    <div className="flex flex-col gap-3">
      {status === "failed" && (
        <p role="alert" className="text-red-600">
          로그인하지 못했습니다. 다시 시도해 주세요.
        </p>
      )}
      <button
        type="button"
        onClick={signIn}
        disabled={status === "redirecting"}
        className="rounded border px-4 py-2 disabled:opacity-50"
      >
        {status === "redirecting" ? "구글로 이동 중…" : "구글로 로그인"}
      </button>
    </div>
  );
}
