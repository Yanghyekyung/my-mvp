import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/app/_ui/AppHeader";
import { Frame } from "@/app/_ui/Frame";
import { Loading } from "@/app/_ui/Loading";
import { errorText, heading, sub, title } from "@/app/_ui/tokens";
import { countedKeys, hiddenKeys } from "@/lib/trip";
import TripRow from "@/app/TripRow";
import { signOut } from "@/app/actions";
import TripForm from "./TripForm";

// 만들기 화면: 제목 → 입력 → 핵심 버튼 1개 (docs/design.md "폼 화면").
// 로그인한 사람의 메인(`/`, app/home)과 `/trips/new`가 같은 화면을 쓴다 (2026-12-21).
// header=false이면 맨 위 공통 헤더를 뺀다(메인 `/`는 헤더가 없다, 2026-12-21 메이커).
export default function NewTripScreen({
  searchParams,
  header = true,
}: Pick<PageProps<"/trips/new">, "searchParams"> & { header?: boolean }) {
  return (
    <Frame>
      {/* 안내 글과 입력(여행지) 사이는 40px: 화면 틀의 간격 64px에서 24px를 줄인다 (2026-12-21, 메이커) */}
      <header
        className="flex flex-col"
        style={{ gap: 8, marginBottom: -24 }}
      >
        {header && <AppHeader name="준비물 작성" />}
        <h1 style={title}>여행 준비물 작성하기</h1>
        <p className="text-base">여행지와 여행 기간을 선택하면 맞춤 준비물 리스트를 만들어 드릴게요.</p>
      </header>
      <Suspense fallback={<Loading />}>
        <Form searchParams={searchParams} />
      </Suspense>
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

const RECENT = 3;

// 준비물 리스트가 있는 사람에게만: "확인" 아래에 표 한 줄 3개(출발일 빠른 순)와 제목 옆 "더보기" 링크.
async function MyTrips() {
  await io();
  const supabase = await createClient();
  // 내 것만 읽히는 것은 RLS가 보장한다.
  const { data: trips } = await supabase
    .from("trips")
    .select(
      "id, depart_on, countries(code, name_ko, country_info(kind)), cities(name_ko), checks(item_key), custom_items(checked)",
    )
    .order("depart_on")
    .order("created_at")
    .limit(RECENT)
    .overrideTypes<Row[], { merge: false }>();
  // 못 읽었거나 하나도 없으면 아무것도 보이지 않는다.
  if (!trips?.length) return null;
  return (
    <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
      <div className="flex items-center justify-between">
        <h2 style={heading}>내 여행 준비물</h2>
        <Link href="/trips" className="underline" style={{ fontWeight: 500 }}>
          더보기
        </Link>
      </div>
      {trips.map((trip) => {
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
            countryCode={trip.countries.code}
            total={counted.length + trip.custom_items.length}
            done={
              trip.checks.filter((c) => counted.includes(c.item_key)).length +
              trip.custom_items.filter((c) => c.checked).length
            }
          />
        );
      })}
    </section>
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
      {signedIn && (
        <Suspense fallback={null}>
          <MyTrips />
        </Suspense>
      )}
      {signedIn && (
        <footer
          className="flex items-center justify-between"
          style={{ gap: "var(--gap)" }}
        >
          <p className="text-sm" style={sub}>
            {data?.claims.email} 로 로그인했습니다.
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
      )}
    </>
  );
}
