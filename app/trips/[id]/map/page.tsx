import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isMapFile, MOFA_ALERT_PAGE } from "@/lib/riskAlerts";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { AppHeader } from "@/app/_ui/AppHeader";
import { Frame } from "@/app/_ui/Frame";
import { Loading } from "@/app/_ui/Loading";
import { NoticeBody } from "@/app/_ui/Notice";
import {
  errorText,
  primaryButton,
  primaryButtonClass,
  sub,
  title,
} from "@/app/_ui/tokens";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 외교부 지도 주소는 열면 파일이 내려받아진다. 그림으로 화면에 띄운다.
// 디자인을 적용한 틀(Frame) 안에: 제목 → 안내 → 지도 → 출처 (docs/design.md "지도 화면").
export default function MapPage({ params }: PageProps<"/trips/[id]/map">) {
  return (
    <Frame>
      <Suspense fallback={<Loading />}>
        {params.then(({ id }) => (
          <RiskMap id={id} />
        ))}
      </Suspense>
    </Frame>
  );
}

// 없는 준비물 리스트(없는 주소, 남의 것). 이 화면은 새 탭이라 "내 준비물 리스트"로 갈 수 있게 한다.
function Missing() {
  return (
    <NoticeBody
      back={false}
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
      <p>찾을 수 없는 준비물 리스트입니다.</p>
    </NoticeBody>
  );
}

async function RiskMap({ id }: { id: string }) {
  await io();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");
  if (!UUID.test(id)) return <Missing />;

  const { data: trip, error } = await supabase
    .from("trips")
    .select("country_code, countries(name_ko)")
    .eq("id", id)
    .maybeSingle<{ country_code: string; countries: { name_ko: string } }>();
  if (error) throw new Error("준비물 리스트를 불러오지 못했습니다.");
  if (!trip) return <Missing />;

  const { data: alerts, error: alertError } = await supabase
    .from("risk_alerts")
    .select("source_url")
    .eq("country_code", trip.country_code);
  const mapUrl = alerts
    ?.map((a) => a.source_url as string)
    .find(isMapFile);
  const name = trip.countries.name_ko;

  return (
    <>
      <header className="flex flex-col" style={{ gap: 8 }}>
        <AppHeader name="여행경보 지도" />
        <h1 style={title}>{name} 여행경보 지도</h1>
        <p className="text-sm" style={sub}>
          이 탭을 닫으면 준비물 리스트로 돌아갑니다.
        </p>
      </header>
      {alertError ? (
        <p role="alert" className="text-base" style={errorText}>
          지도를 불러오지 못했습니다.
        </p>
      ) : !mapUrl ? (
        <p className="text-base">이 나라의 지도가 없습니다</p>
      ) : (
        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <p className="text-base">
            외교부가 만든 지도입니다. 색이 경보 단계를 뜻합니다. 지도는 경보
            목록보다 오래된 것일 수 있습니다.
          </p>
          {/* 외부 그림이라 next/image를 쓰지 않는다. 우리 주소는 보내지 않는다. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mapUrl}
            alt={`${name} 여행경보 지도`}
            referrerPolicy="no-referrer"
            className="h-auto w-full"
            style={{
              border: "1px solid var(--hairline)",
              borderRadius: "var(--radius-card)",
            }}
          />
          <p className="text-sm" style={sub}>
            출처:{" "}
            <a
              href={MOFA_ALERT_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              외교부 해외안전여행
            </a>
          </p>
        </section>
      )}
    </>
  );
}
