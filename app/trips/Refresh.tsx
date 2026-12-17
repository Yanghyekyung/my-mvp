"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// 뒤로 가기로 돌아오면 Next가 저장해 둔 옛 화면을 보여 준다.
// 화면이 보일 때마다 다시 읽어 확인 개수를 맞춘다.
export default function Refresh() {
  const router = useRouter();
  useEffect(() => {
    router.refresh();
  }, [router]);
  return null;
}
