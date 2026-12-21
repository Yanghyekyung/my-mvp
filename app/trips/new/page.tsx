import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Frame } from "@/app/_ui/Frame";
import { Loading } from "@/app/_ui/Loading";
import { errorText, sub, title } from "@/app/_ui/tokens";
import TripForm from "./TripForm";

// 만들기 화면: 제목 → 입력 → 핵심 버튼 1개 (docs/design.md "폼 화면").
export default function NewTripPage({ searchParams }: PageProps<"/trips/new">) {
  return (
    <Frame>
      <header className="flex flex-col" style={{ gap: 8 }}>
        <Link href="/" className="text-sm underline" style={sub}>
          처음으로
        </Link>
        <h1 style={title}>새 준비물 리스트</h1>
        <p className="text-base">
          목적지와 날짜를 정하면 여행경보·날씨·입국 절차·준비물이 한 곳에 모입니다.
        </p>
      </header>
      <Suspense fallback={<Loading />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </Frame>
  );
}

async function Form({
  searchParams,
}: Pick<PageProps<"/trips/new">, "searchParams">) {
  await io();
  const { failed } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  // 로그인하지 않아도 열린다. 로그인 안내는 "만들기"를 누를 때 나온다 (2026-12-21).
  const signedIn = Boolean(data?.claims);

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
  return (
    <>
      {failed && (
        <p role="alert" className="text-base" style={errorText}>
          로그인은 됐지만 준비물 리스트를 만들지 못했습니다. 다시 한 번 눌러 주세요.
        </p>
      )}
      <TripForm countries={countries} signedIn={signedIn} />
    </>
  );
}
