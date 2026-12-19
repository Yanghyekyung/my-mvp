import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Frame } from "@/app/_ui/Frame";
import { Loading } from "@/app/_ui/Loading";
import { errorText, sub, title } from "@/app/_ui/tokens";
import TripForm from "./TripForm";

// 만들기 화면: 제목 → 입력 → 핵심 버튼 1개 (docs/design.md "폼 화면").
export default function NewTripPage() {
  return (
    <Frame>
      <header className="flex flex-col" style={{ gap: 8 }}>
        <Link href="/" className="text-sm underline" style={sub}>
          처음으로
        </Link>
        <h1 style={title}>새 체크리스트</h1>
        <p className="text-base">
          목적지와 날짜를 정하면 여행경보·날씨·입국 절차·준비물이 한 곳에 모입니다.
        </p>
      </header>
      <Suspense fallback={<Loading />}>
        <Form />
      </Suspense>
    </Frame>
  );
}

async function Form() {
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  if (!data?.claims) redirect("/login");

  const { data: countries, error } = await supabase
    .from("countries")
    .select("code, name_ko, cities(id, name_ko)")
    .order("name_ko")
    .order("sort_order", { referencedTable: "cities" });

  if (error || !countries?.length)
    return (
      <p role="alert" className="text-base" style={errorText}>
        나라 목록을 불러오지 못했습니다.
      </p>
    );
  return <TripForm countries={countries} />;
}
