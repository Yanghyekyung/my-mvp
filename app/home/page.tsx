import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { countedKeys, hiddenKeys } from "@/lib/trip";
import { Frame } from "@/app/_ui/Frame";
import { Loading } from "@/app/_ui/Loading";
import {
  errorText,
  primaryButton,
  primaryButtonClass,
  sub,
  title,
} from "@/app/_ui/tokens";
import { signOut } from "../actions";
import Refresh from "../trips/Refresh";
import TripRow from "../TripRow";

// 로그인한 사람의 메인 화면: 내 목록이 먼저(시안 B). docs/design.md "메인 화면" 참고.
// 주소는 `/`이다. proxy.ts가 로그인한 사람의 `/` 요청을 여기로 보낸다(rewrite).
// 로그아웃한 사람의 `/`는 랜딩(app/page.tsx)이다.
export default function HomePage() {
  return (
    <Frame>
      <Refresh />
      <Suspense fallback={<Loading />}>
        <Account />
      </Suspense>
    </Frame>
  );
}

type Row = {
  id: string;
  depart_on: string;
  countries: { name_ko: string; country_info: { kind: string }[] };
  cities: { name_ko: string } | null;
  checks: { item_key: string }[];
  custom_items: { checked: boolean }[];
};

const RECENT = 3;

async function Account() {
  // getClaims()는 토큰 만료를 현재 시각으로 확인한다. 요청 시점에만 실행한다.
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  if (!data?.claims) redirect("/login");

  // 내 것만 읽히는 것은 RLS가 보장한다.
  const { data: trips, error: tripsError } = await supabase
    .from("trips")
    .select(
      "id, depart_on, countries(name_ko, country_info(kind)), cities(name_ko), checks(item_key), custom_items(checked)",
    )
    .order("depart_on")
    .order("created_at")
    .limit(RECENT)
    .overrideTypes<Row[], { merge: false }>();

  const hasTrips = !tripsError && trips.length > 0;

  return (
    <>
      <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
        <div className="flex items-center justify-between">
          <h1 style={title}>내 준비물 리스트</h1>
          {hasTrips && (
            <Link
              href="/trips"
              className="underline"
              style={{ fontWeight: 500 }}
            >
              모두 보기
            </Link>
          )}
        </div>
        {hasTrips ? (
          trips.map((trip) => {
            const counted = countedKeys(
              hiddenKeys(trip.countries.country_info.map((row) => row.kind)),
            );
            return (
            <TripRow
              key={trip.id}
              id={trip.id}
              place={
                trip.cities
                  ? `${trip.countries.name_ko} · ${trip.cities.name_ko}`
                  : trip.countries.name_ko
              }
              departOn={trip.depart_on}
              total={counted.length + trip.custom_items.length}
              done={
                trip.checks.filter((c) => counted.includes(c.item_key))
                  .length + trip.custom_items.filter((c) => c.checked).length
              }
            />
            );
          })
        ) : tripsError ? (
          // 못 읽은 것을 "없습니다"로 보이게 하지 않는다.
          <p role="alert" className="text-base" style={errorText}>
            내 준비물 리스트를 불러오지 못했습니다. 새로고침해 주세요.
          </p>
        ) : (
          <p className="text-base">
            아직 만든 준비물 리스트가 없어요. 첫 준비물 리스트를 만들어 보세요. 목적지와
            날짜를 정하면 여행경보·날씨·입국 절차·준비물이 한 곳에 모입니다.
          </p>
        )}
      </section>

      {/* 핵심 버튼 1개: 만들기는 새 페이지(/trips/new)에서 한다. */}
      <Link href="/trips/new" className={`block text-center ${primaryButtonClass}`}
        style={primaryButton}
      >
        새 준비물 리스트 만들기
      </Link>

      <footer
        className="flex items-center justify-between"
        style={{ gap: "var(--gap)" }}
      >
        <p className="text-sm" style={sub}>
          {data.claims.email} 로 로그인했습니다.
        </p>
        <form action={signOut}>
          <button
            type="submit"
            className="underline"
            style={{ fontSize: 16, fontWeight: 500 }}
          >
            로그아웃
          </button>
        </form>
      </footer>
    </>
  );
}
