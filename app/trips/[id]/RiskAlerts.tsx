import { io } from "next/cache";
import Link from "next/link";
import {
  fetchAlerts,
  isMapFile,
  MOFA_ALERT_PAGE,
  saveAlerts,
} from "@/lib/riskAlerts";
import { REVIEWED_ON, splitByRegion } from "@/lib/riskRegions";
import { createClient } from "@/lib/supabase/server";
import { bold, errorText, sub } from "@/app/_ui/tokens";
import { badgesFor, InfoRow, SourceLine } from "./ui";

// 위험지역 정보는 7일이 지나면 오래된 것으로 본다 (decisions.md D8).
const MAX_AGE_DAYS = 7;
// 저장한 값이 하루보다 오래됐으면 새로 가져온다 (slices.md S4).
const REFRESH_AFTER_MS = 24 * 60 * 60 * 1000;

const SPECIAL_ALERT_PAGE =
  "https://www.0404.go.kr/travelAlert/apntStatus/specialTravelCutn";

type Alert = {
  level: string;
  region_text: string;
  source_url: string;
  fetched_at: string;
};

// 저장한 값을 읽고, 필요하면 외교부에서 새로 가져온다.
async function loadAlerts(countryCode: string) {
  const supabase = await createClient();
  const { data: saved, error } = await supabase
    .from("risk_alerts")
    .select("level, region_text, source_url, fetched_at")
    .eq("country_code", countryCode)
    .order("id");
  if (error) return null;

  await io();
  const now = Date.now();
  const newest = Math.max(0, ...saved.map((a) => Date.parse(a.fetched_at)));
  if (now - newest <= REFRESH_AFTER_MS)
    return { alerts: saved as Alert[], refresh: "not-needed" as const };

  let fetched;
  try {
    fetched = await fetchAlerts(countryCode);
  } catch (cause) {
    console.error("여행경보 가져오기 실패:", (cause as Error).message);
    return { alerts: saved as Alert[], refresh: "failed" as const };
  }

  try {
    await saveAlerts(countryCode, fetched);
  } catch (cause) {
    // 저장은 못 했어도 방금 가져온 값은 보여 준다.
    console.error("여행경보 저장 실패:", (cause as Error).message);
  }
  const fetchedAt = new Date(now).toISOString();
  return {
    alerts: fetched.map((a) => ({ ...a, fetched_at: fetchedAt })),
    refresh: "updated" as const,
    checkedAt: fetchedAt,
  };
}

function AlertList({ alerts }: { alerts: (Alert & { note?: string })[] }) {
  return (
    <ul className="flex flex-col" style={{ gap: "var(--gap)" }}>
      {alerts.map((alert) => (
        <li
          key={`${alert.level} ${alert.region_text}`}
          className="flex flex-col"
          style={{ gap: 8 }}
        >
          <p className="text-base">
            <span style={bold}>{alert.level}</span> · {alert.region_text}
          </p>
          {alert.note && (
            <p className="text-sm" style={sub}>
              {alert.note}
            </p>
          )}
          <SourceLine
            checkedAt={alert.fetched_at}
            sourceUrl={
              isMapFile(alert.source_url) ? MOFA_ALERT_PAGE : alert.source_url
            }
            logAs="risk"
          />
        </li>
      ))}
    </ul>
  );
}

// 경보 단계들을 한 줄로 (같은 단계는 한 번만)
const levels = (alerts: { level: string }[]) =>
  [...new Set(alerts.map((a) => a.level))].join(" · ");

export default async function RiskAlerts({
  countryCode,
  city,
  tripId,
}: {
  countryCode: string;
  city: string | null;
  tripId: string;
}) {
  const result = await loadAlerts(countryCode);
  const name = "위험지역";
  // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
  if (!result)
    return (
      <InfoRow
        itemKey="risk"
        name={name}
        headline="위험지역 정보를 불러오지 못했습니다."
        headlineAlert
      />
    );

  // 지역이 없는 예전 체크리스트와 경보 0건은 나누지 않는다.
  const split =
    city && result.alerts.length > 0
      ? splitByRegion(countryCode, city, result.alerts)
      : null;
  // 지도는 나라마다 하나라서 링크를 한 번만 보여 준다.
  const hasMap = result.alerts.some((a) => isMapFile(a.source_url));
  const checkedAtOfAny =
    result.alerts[0]?.fetched_at ??
    ("checkedAt" in result ? result.checkedAt : undefined);

  // 접혀 있어도 보이는 핵심 문구와 배지
  let headline: string;
  let shown: Alert[];
  if (split) {
    shown = split.here;
    headline =
      split.here.length > 0
        ? levels(split.here)
        : `${city}에 해당하는 경보는 목록에 없습니다`;
  } else if (result.alerts.length > 0) {
    shown = result.alerts;
    headline = levels(result.alerts);
  } else if (result.refresh === "updated") {
    shown = [];
    headline = "조회된 경보 없음";
  } else {
    shown = [];
    headline = "아직 확인하지 못했습니다";
  }
  const hasData = result.alerts.length > 0 || result.refresh === "updated";
  const badges = !hasData
    ? ["기준이 불명확함"]
    : badgesFor(
        (shown.length > 0
          ? shown.map((a) => a.fetched_at)
          : [checkedAtOfAny!]
        ).map((checkedAt) => ({
          checkedAt,
          maxAgeDays: MAX_AGE_DAYS,
          unclear: false,
        })),
      );

  return (
    <InfoRow itemKey="risk" name={name} headline={headline} badges={badges}>
      {result.refresh === "updated" && (
        <p className="text-sm" style={sub}>
          외교부에서 새로 가져옴
        </p>
      )}
      {result.refresh === "failed" && (
        <p role="alert" className="text-sm" style={{ ...bold, ...errorText }}>
          새로 가져오지 못했습니다.
          {result.alerts.length > 0 && " 저장한 값을 보여 줍니다."}
        </p>
      )}

      {split ? (
        <>
          {split.here.length > 0 ? (
            <AlertList alerts={split.here} />
          ) : (
            <SourceLine
              checkedAt={result.alerts[0].fetched_at}
              sourceUrl={MOFA_ALERT_PAGE}
              logAs="risk"
            />
          )}
          {split.elsewhere.length > 0 && (
            <details>
              <summary className="cursor-pointer text-base underline" style={bold}>
                이 나라의 다른 지역 경보 {split.elsewhere.length}건
              </summary>
              <div style={{ marginTop: 8 }}>
                <AlertList alerts={split.elsewhere} />
              </div>
            </details>
          )}
          <p className="text-sm" style={sub}>
            지역 구분은 {REVIEWED_ON}에 외교부 문구를 읽고 이 서비스에서
            정리했습니다. 가는 곳이 도시 밖이면 원문을 확인하세요.
          </p>
        </>
      ) : result.alerts.length > 0 ? (
        <>
          {city && (
            <p className="text-sm" style={bold}>
              지역별로 나누지 못해 나라 전체 경보를 보여 줍니다.
            </p>
          )}
          <AlertList alerts={result.alerts} />
        </>
      ) : result.refresh === "updated" ? (
        <SourceLine
          checkedAt={result.checkedAt}
          sourceUrl={MOFA_ALERT_PAGE}
          logAs="risk"
        />
      ) : (
        <p className="text-base">아직 확인하지 못했습니다 · 기준이 불명확함</p>
      )}

      {hasMap && (
        <p className="text-sm" style={sub}>
          {/* 새 탭으로 열어, 돌아올 때 "다시 열기"로 세지 않게 한다. */}
          <Link
            href={`/trips/${tripId}/map`}
            target="_blank"
            className="underline"
          >
            위험지도 보기
          </Link>
        </p>
      )}

      <p className="text-sm" style={sub}>
        특별여행주의보는 이 목록에 따로 표시되지 않습니다.{" "}
        <a
          href={SPECIAL_ALERT_PAGE}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          외교부에서 확인
        </a>
      </p>
    </InfoRow>
  );
}
