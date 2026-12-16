import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { PACKING_ITEMS, stayDays } from "@/lib/trip";
import ArrivalCard from "./ArrivalCard";
import CountryItems from "./CountryItems";
import Entry from "./Entry";
import RiskAlerts from "./RiskAlerts";
import Weather from "./Weather";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function TripPage({ params }: PageProps<"/trips/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <Link href="/" className="text-sm underline">
        처음으로
      </Link>
      <Suspense fallback={<p>불러오는 중…</p>}>
        {params.then(({ id }) => (
          <Trip id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function Trip({ id }: { id: string }) {
  await io();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  // 남의 체크리스트는 RLS가 걸러서, 없는 주소와 똑같이 보인다.
  if (!UUID.test(id)) return <Missing />;
  const { data: trip, error } = await supabase
    .from("trips")
    .select(
      "country_code, city_id, depart_on, return_on, countries(name_ko), cities(name_ko)",
    )
    .eq("id", id)
    .maybeSingle<{
      country_code: string;
      city_id: number | null;
      depart_on: string;
      return_on: string;
      countries: { name_ko: string };
      cities: { name_ko: string } | null;
    }>();
  if (error) throw new Error("체크리스트를 불러오지 못했습니다.");
  if (!trip) return <Missing />;

  return (
    <>
      <h1 className="text-xl font-bold">
        {trip.countries.name_ko}
        {trip.cities && ` · ${trip.cities.name_ko}`}
      </h1>
      <p>
        {trip.depart_on} ~ {trip.return_on} · 체류{" "}
        {stayDays(trip.depart_on, trip.return_on)}일
      </p>
      <p className="text-sm text-gray-600">
        실제 도착·출국일과 하루 정도 다를 수 있음
      </p>
      <Suspense fallback={<p>입국 정보 불러오는 중…</p>}>
        <Entry
          countryCode={trip.country_code}
          stay={stayDays(trip.depart_on, trip.return_on)}
        />
      </Suspense>
      <Suspense fallback={<p>신고서 정보 불러오는 중…</p>}>
        <ArrivalCard countryCode={trip.country_code} />
      </Suspense>
      <Suspense fallback={<p>위험지역 불러오는 중…</p>}>
        <RiskAlerts
          countryCode={trip.country_code}
          city={trip.cities?.name_ko ?? null}
        />
      </Suspense>
      <Suspense fallback={<p>날씨 불러오는 중…</p>}>
        <Weather
          countryCode={trip.country_code}
          cityId={trip.city_id}
          departOn={trip.depart_on}
          returnOn={trip.return_on}
        />
      </Suspense>
      <h2 className="font-bold">기본 준비물</h2>
      <ul className="list-disc pl-5">
        {PACKING_ITEMS.map((item) => (
          <li key={item.key}>{item.label}</li>
        ))}
      </ul>
      <Suspense fallback={<p>나라별 준비물 불러오는 중…</p>}>
        <CountryItems countryCode={trip.country_code} />
      </Suspense>
    </>
  );
}

function Missing() {
  return <p>없는 체크리스트</p>;
}
