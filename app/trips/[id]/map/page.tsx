import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isMapFile, MOFA_ALERT_PAGE } from "@/lib/riskAlerts";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 외교부 지도 주소는 열면 파일이 내려받아진다. 그림으로 화면에 띄운다.
export default function MapPage({ params }: PageProps<"/trips/[id]/map">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-4">
      <Suspense fallback={<p>불러오는 중…</p>}>
        {params.then(({ id }) => (
          <RiskMap id={id} />
        ))}
      </Suspense>
      <p className="text-sm text-gray-600">
        이 탭을 닫으면 체크리스트로 돌아갑니다.
      </p>
    </main>
  );
}

async function RiskMap({ id }: { id: string }) {
  await io();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");
  if (!UUID.test(id)) return <p>없는 체크리스트</p>;

  const { data: trip, error } = await supabase
    .from("trips")
    .select("country_code, countries(name_ko)")
    .eq("id", id)
    .maybeSingle<{ country_code: string; countries: { name_ko: string } }>();
  if (error) throw new Error("체크리스트를 불러오지 못했습니다.");
  if (!trip) return <p>없는 체크리스트</p>;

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
      <h1 className="text-xl font-bold">{name} 위험지도</h1>
      {alertError ? (
        <p role="alert" className="text-red-600">
          지도를 불러오지 못했습니다.
        </p>
      ) : !mapUrl ? (
        <p>이 나라의 위험지도가 없습니다</p>
      ) : (
        <>
          <p className="text-sm text-gray-600">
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
          />
          <p className="text-sm text-gray-600">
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
        </>
      )}
    </>
  );
}
