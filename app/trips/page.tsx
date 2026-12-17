import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ITEM_KEYS } from "@/lib/trip";
import DeleteTrip from "./DeleteTrip";
import Refresh from "./Refresh";

export default function TripsPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <Link href="/" className="text-sm underline">
        처음으로
      </Link>
      <h1 className="text-xl font-bold">내 체크리스트</h1>
      <Refresh />
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Trips />
      </Suspense>
    </main>
  );
}

type Row = {
  id: string;
  depart_on: string;
  countries: { name_ko: string };
  cities: { name_ko: string } | null;
  checks: { item_key: string }[];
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
      "id, depart_on, countries(name_ko), cities(name_ko), checks(item_key)",
    )
    .order("depart_on")
    .order("created_at")
    .overrideTypes<Row[], { merge: false }>();

  if (error)
    // 못 읽은 것을 "없습니다"로 보이게 하지 않는다.
    return (
      <p role="alert" className="text-red-600">
        목록을 불러오지 못했습니다. 새로고침해 주세요.
      </p>
    );
  if (!trips.length) return <p>만든 체크리스트가 없습니다</p>;

  return (
    <ul className="flex flex-col gap-2">
      {trips.map((trip) => {
        const place = trip.cities
          ? `${trip.countries.name_ko} · ${trip.cities.name_ko}`
          : trip.countries.name_ko;
        return (
          <li key={trip.id} className="flex gap-2">
            <Link
              href={`/trips/${trip.id}`}
              className="flex flex-1 flex-col rounded border p-3"
            >
              <span className="font-bold">{place}</span>
              <span className="text-sm">출발일 {trip.depart_on}</span>
              <span className="text-sm">
                {ITEM_KEYS.length}개 중{" "}
                {
                  trip.checks.filter((c) => ITEM_KEYS.includes(c.item_key))
                    .length
                }
                개 확인
              </span>
            </Link>
            <DeleteTrip
              tripId={trip.id}
              name={`${place} (${trip.depart_on} 출발)`}
            />
          </li>
        );
      })}
    </ul>
  );
}
