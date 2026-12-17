import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import TripForm from "./TripForm";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-xl font-bold">여행 전 체크리스트</h1>
      <Link href="/trips" className="underline">
        내 체크리스트 보기
      </Link>
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Account />
      </Suspense>
    </main>
  );
}

async function Account() {
  // getClaims()는 토큰 만료를 현재 시각으로 확인한다. 요청 시점에만 실행한다.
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

  return (
    <div className="flex flex-col gap-6">
      {error || !countries?.length ? (
        <p role="alert" className="text-red-600">
          나라 목록을 불러오지 못했습니다.
        </p>
      ) : (
        <TripForm countries={countries} />
      )}
      <p>{data.claims.email} 로 로그인했습니다.</p>
      <form action={signOut}>
        <button type="submit" className="rounded border px-4 py-2">
          로그아웃
        </button>
      </form>
    </div>
  );
}
