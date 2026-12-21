import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  HIDE_WITHOUT_INFO,
  hiddenKeys,
  PACKING_ITEMS,
  stayDays,
} from "@/lib/trip";
import ArrivalCard from "./ArrivalCard";
import { CheckProgress, Checks } from "./Checks";
import LogReopen from "./LogReopen";
import Passport from "./Passport";
import CountryItems from "./CountryItems";
import CustomItems from "./CustomItems";
import DutyFree from "./DutyFree";
import PowerBankNotes from "./PowerBankNotes";
import EditDates from "./EditDates";
import Entry from "./Entry";
import RiskAlerts from "./RiskAlerts";
import { primaryButton, primaryButtonClass, title } from "@/app/_ui/tokens";
import { NoticeBody } from "@/app/_ui/Notice";
import { COUNTRY_IMAGES } from "@/lib/countryImages";
import { Loading } from "@/app/_ui/Loading";
import { AppHeader } from "@/app/_ui/AppHeader";
import {
  Frame,
  Group,
  PackingRow,
  RowLoading,
  TopCard,
} from "./ui";
import Weather from "./Weather";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function TripPage({ params }: PageProps<"/trips/[id]">) {
  return (
    <Frame>
      <Suspense fallback={<Loading />}>
        {params.then(({ id }) => (
          <Trip id={id} />
        ))}
      </Suspense>
    </Frame>
  );
}

async function Trip({ id }: { id: string }) {
  await io();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  // 남의 준비물 리스트는 RLS가 걸러서, 없는 주소와 똑같이 보인다.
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
  if (error) throw new Error("준비물 리스트를 불러오지 못했습니다.");
  if (!trip) return <Missing />;

  const { data: checks, error: checkError } = await supabase
    .from("checks")
    .select("item_key")
    .eq("trip_id", id);

  // 내가 직접 추가한 항목 (S15). 못 읽으면 체크 기록을 못 읽은 것과 같게 다룬다.
  const { data: custom, error: customError } = await supabase
    .from("custom_items")
    .select("id, label, checked")
    .eq("trip_id", id)
    .order("created_at")
    .order("id");
  const loadFailed = checkError || customError;

  // 나라 자료가 없는 입국 사전 절차·입국신고서는 목록에서 숨긴다 (2026-12-21).
  // 못 읽었을 때는 숨기지 않고, 각 줄이 "불러오지 못했습니다"를 보여 준다.
  const { data: infoKinds, error: infoError } = await supabase
    .from("country_info")
    .select("kind")
    .eq("country_code", trip.country_code)
    .in("kind", [...HIDE_WITHOUT_INFO]);
  const image = COUNTRY_IMAGES[trip.country_code];
  const editDates = (
    <EditDates
      tripId={id}
      departOn={trip.depart_on}
      returnOn={trip.return_on}
    />
  );
  const hidden = infoError
    ? []
    : hiddenKeys((infoKinds ?? []).map((row) => row.kind as string));

  return (
    // key: 다른 준비물 리스트로 옮기면 체크 상태를 새로 시작한다.
    <Checks
      key={id}
      tripId={id}
      initial={loadFailed ? null : checks.map((c) => c.item_key as string)}
      initialCustom={custom ?? []}
      hidden={hidden}
    >
      {/* 이미지가 있으면 이미지와 "여행경보" 글자 사이는 40px: 화면 틀의 간격 64px에서 40px를 줄이고 첫 줄 위 여백 16px이 더해진다 (2026-12-21, 메이커) */}
      <header
        className="flex flex-col"
        style={{ gap: 8, marginBottom: image ? -40 : 0 }}
      >
        <AppHeader name="준비물 리스트" gap={image ? 20 : 40} />
        {/* 대표 이미지가 있는 나라는 제목·날짜 뒤에 이미지를 깔고 글자를 흰색으로 한다 */}
        <div
          className="flex flex-col justify-end"
          style={
            image
              ? {
                  gap: 8,
                  minHeight: 280,
                  padding: 24,
                  borderRadius: "var(--radius-card)",
                  color: "#fff",
                  backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.65), rgba(0,0,0,0.15)), url(${image.src})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : { gap: 8 }
          }
        >
          <h1 style={title}>
            {trip.countries.name_ko}
            {trip.cities && ` · ${trip.cities.name_ko}`}
          </h1>
          <p className="text-base">
            {trip.depart_on} ~ {trip.return_on} · 체류{" "}
            {stayDays(trip.depart_on, trip.return_on)}일
          </p>
          {/* 이미지가 있으면 "날짜 수정"도 날짜 밑, 사진 위에 둔다 (2026-12-21, 메이커) */}
          {image && editDates}
        </div>
        {!image && <div style={{ marginTop: "var(--gap)" }}>{editDates}</div>}
      </header>
      <LogReopen tripId={id} />

      {/* 위험지역·날씨는 체크하는 항목이 아니라 먼저 읽는 정보라, 준비물 리스트 위에 둔다 */}
      <div className="flex flex-col" style={{ gap: "var(--gap)" }}>
        <TopCard>
          <Suspense fallback={<RowLoading>여행경보 불러오는 중…</RowLoading>}>
            <RiskAlerts
              countryCode={trip.country_code}
              city={trip.cities?.name_ko ?? null}
              tripId={id}
            />
          </Suspense>
        </TopCard>
        <TopCard>
          <Suspense fallback={<RowLoading>날씨 불러오는 중…</RowLoading>}>
            <Weather
              countryCode={trip.country_code}
              cityId={trip.city_id}
              departOn={trip.depart_on}
              returnOn={trip.return_on}
            />
          </Suspense>
        </TopCard>
      </div>

      {/* 스크롤해도 위에 붙어 있어, 어디를 보고 있든 남은 개수가 보인다 */}
      <div
        className="flex flex-col"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1,
          gap: 8,
          background: "var(--bg)",
          margin: "calc(var(--gap) * -1) calc(var(--pad) * -1)",
          padding: "var(--gap) var(--pad)",
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        <CheckProgress />
      </div>

      <Group name="먼저 확인할 것">
        <Suspense fallback={<RowLoading>여권 정보 불러오는 중…</RowLoading>}>
          <Passport countryCode={trip.country_code} />
        </Suspense>
        {!hidden.includes("entry") && (
          <Suspense fallback={<RowLoading>입국 정보 불러오는 중…</RowLoading>}>
            <Entry
              countryCode={trip.country_code}
              stay={stayDays(trip.depart_on, trip.return_on)}
            />
          </Suspense>
        )}
        {!hidden.includes("arrival_card") && (
          <Suspense
            fallback={<RowLoading>신고서 정보 불러오는 중…</RowLoading>}
          >
            <ArrivalCard countryCode={trip.country_code} />
          </Suspense>
        )}
        <DutyFree />
      </Group>

      <Group name="나라별 준비물">
        <Suspense fallback={<RowLoading>나라별 준비물 불러오는 중…</RowLoading>}>
          <CountryItems
            countryCode={trip.country_code}
            countryName={trip.countries.name_ko}
          />
        </Suspense>
      </Group>

      {/* 제목 오른쪽 "추가" 버튼으로 내가 직접 항목을 더하고, 고정 준비물 줄 아래에 이어진다 */}
      <CustomItems name="기본 준비물">
        {PACKING_ITEMS.map((item) => (
          <PackingRow key={item.key} itemKey={item.key} label={item.label}>
            {item.key === "charger" && <PowerBankNotes />}
          </PackingRow>
        ))}
      </CustomItems>

      {/* 체크는 누를 때 이미 저장된다. 이 버튼은 목록으로 가기만 한다. */}
      <Link
        href="/trips"
        className={`text-center ${primaryButtonClass}`}
        style={primaryButton}
      >
        확인
      </Link>
    </Checks>
  );
}

// 없는 주소이거나 남의 준비물 리스트일 때. 어느 쪽인지는 알려 주지 않는다(RLS).
function Missing() {
  return (
    <NoticeBody
      heading="없는 준비물 리스트"
      action={
        <Link
          href="/trips"
          className={`block text-center ${primaryButtonClass}`}
          style={primaryButton}
        >
          내 준비물 리스트
        </Link>
      }
    >
      <p>찾을 수 없는 준비물 리스트입니다. 내 준비물 리스트에서 다시 열어 주세요.</p>
    </NoticeBody>
  );
}
