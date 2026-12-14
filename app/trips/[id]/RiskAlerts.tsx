import { createClient } from "@/lib/supabase/server";
import SourceNote from "./SourceNote";

// 위험지역 정보는 7일이 지나면 오래된 것으로 본다 (decisions.md D8).
const MAX_AGE_DAYS = 7;

export default async function RiskAlerts({
  countryCode,
}: {
  countryCode: string;
}) {
  const supabase = await createClient();
  const { data: alerts, error } = await supabase
    .from("risk_alerts")
    .select("id, level, region_text, source_url, fetched_at")
    .eq("country_code", countryCode)
    .order("id");

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-bold">위험지역</h2>
      {error ? (
        // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
        <p role="alert" className="text-red-600">
          위험지역 정보를 불러오지 못했습니다.
        </p>
      ) : alerts.length === 0 ? (
        <p>아직 확인하지 못했습니다 · 기준이 불명확함</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <p>
                <strong>{alert.level}</strong> · {alert.region_text}
              </p>
              <SourceNote
                sourceUrl={alert.source_url}
                checkedAt={alert.fetched_at}
                maxAgeDays={MAX_AGE_DAYS}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
