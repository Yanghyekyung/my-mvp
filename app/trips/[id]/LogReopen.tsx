"use client";

import { useEffect } from "react";
import { logReopen } from "@/app/actions";

// 만든 직후의 첫 화면을 빼고, 화면이 열릴 때마다 "다시 열기"를 남긴다.
export default function LogReopen({ tripId }: { tripId: string }) {
  useEffect(() => {
    // 잠깐 기다려, 바로 사라지는 화면은 세지 않는다.
    const timer = setTimeout(() => {
      if (document.cookie.split("; ").includes(`new_trip=${tripId}`)) {
        document.cookie = "new_trip=; max-age=0; path=/";
        return;
      }
      logReopen(tripId).catch(() => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [tripId]);

  return null;
}
