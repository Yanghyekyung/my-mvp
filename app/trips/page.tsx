import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { countedKeys, hiddenKeys } from "@/lib/trip";
import { Frame } from "@/app/_ui/Frame";
import { AppHeader } from "@/app/_ui/AppHeader";
import { Loading } from "@/app/_ui/Loading";
import { ToastProvider } from "@/app/_ui/Toast";
import { errorText, title } from "@/app/_ui/tokens";
import TripRow from "@/app/TripRow";
import DeleteTrip from "./DeleteTrip";
import Refresh from "./Refresh";

// 내 목록 화면: 제목 → 표 한 줄을 세로로 (docs/design.md "목록 화면"). 새로 만들기는 "처음으로"(`/`)로 간다.
export default function TripsPage() {
  return (
    <Frame>
      <ToastProvider>
        {/* 제목과 목록 사이는 40px: 화면 틀의 간격 64px에서 24px를 줄인다 (2026-12-21, 메이커) */}
        <header className="flex flex-col" style={{ gap: 8, marginBottom: -24 }}>
          <AppHeader name="내 여행 준비물 리스트" />
          <h1 style={title}>내 여행지 리스트</h1>
        </header>
        <Refresh />
        <Suspense fallback={<Loading />}>
          <Trips />
        </Suspense>
      </ToastProvider>
    </Frame>
  );
}

type Row = {
  id: string;
  depart_on: string;
  countries: { code: string; name_ko: string; country_info: { kind: string }[] };
  cities: { name_ko: string } | null;
  checks: { item_key: string }[];
  custom_items: { checked: boolean }[];
};

async function Trips() {
  await io();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  // 내 것만 읽히는 것은 RLS가 보장한다.
  const { data: trips, error } = await supabase
    .from("trips")
    .select(
      "id, depart_on, countries(code, name_ko, country_info(kind)), cities(name_ko), checks(item_key), custom_items(checked)",
    )
    .order("depart_on")
    .order("created_at")
    .overrideTypes<Row[], { merge: false }>();

  if (error)
    // 못 읽은 것을 "없습니다"로 보이게 하지 않는다.
    return (
      <p role="alert" className="text-base" style={errorText}>
        목록을 불러오지 못했습니다. 새로고침해 주세요.
      </p>
    );
  if (!trips.length)
    // 메인 `/`와 같은 안내 문구 (docs/design.md "목록 화면")
    return (
      <p className="text-base">
        아직 만든 준비물 리스트가 없어요. 첫 준비물 리스트를 만들어 보세요. 목적지와
        날짜를 정하면 여행경보·날씨·입국 절차·준비물이 한 곳에 모입니다.
      </p>
    );

  return (
    <ul className="flex flex-col" style={{ gap: "var(--gap)" }}>
      {trips.map((trip) => {
        const place = trip.cities
          ? `${trip.countries.name_ko} · ${trip.cities.name_ko}`
          : trip.countries.name_ko;
        const counted = countedKeys(
          hiddenKeys(trip.countries.country_info.map((row) => row.kind)),
        );
        return (
          <li key={trip.id}>
            <TripRow
              id={trip.id}
              place={place}
              departOn={trip.depart_on}
              countryCode={trip.countries.code}
              total={counted.length + trip.custom_items.length}
              done={
                trip.checks.filter((c) => counted.includes(c.item_key))
                  .length + trip.custom_items.filter((c) => c.checked).length
              }
              // 삭제 버튼은 카드 안 맨 아래 오른쪽에 둔다 (2026-12-21).
              action={
                <DeleteTrip
                  tripId={trip.id}
                  name={`${place} (${trip.depart_on} 출발)`}
                />
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
