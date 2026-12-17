import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// 외교부_국가∙지역별 여행경보 (공공데이터포털 15076237)
const API =
  "https://apis.data.go.kr/1262000/TravelAlarmService2/getTravelAlarmList2";

// 단계별 안내 페이지. 지도 주소가 없거나 경보가 0건일 때의 출처다.
export const MOFA_ALERT_PAGE =
  "https://www.0404.go.kr/travelAlert/apntStatus/stepTravelAlert";

const LEVELS: Record<string, string> = {
  "1": "1단계 여행유의",
  "2": "2단계 여행자제",
  "3": "3단계 출국권고",
  "4": "4단계 여행금지",
};

// 외교부 API가 주는 주소는 웹페이지가 아니라 지도 그림을 내려받는 주소다.
export function isMapFile(url: string) {
  return url.includes("/files/image/");
}

export type NewAlert = {
  level: string;
  region_text: string;
  source_url: string;
};

type ApiItem = {
  country_iso_alp2?: string;
  alarm_lvl?: string | null;
  region_ty?: string | null;
  remark?: string | null;
  dang_map_download_url?: string | null;
};

// 실패하면 예외를 던진다. 오류 문구에는 API 키가 든 주소를 넣지 않는다.
export async function fetchAlerts(countryCode: string): Promise<NewAlert[]> {
  const key = process.env.MOFA_API_KEY;
  if (!key) throw new Error("MOFA_API_KEY가 없습니다.");

  const query = new URLSearchParams({
    serviceKey: key,
    returnType: "JSON",
    numOfRows: "50",
    pageNo: "1",
    "cond[country_iso_alp2::EQ]": countryCode,
  });
  const response = await fetch(`${API}?${query}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`외교부 API 응답 ${response.status}`);

  const result = (await response.json())?.response;
  if (result?.header?.resultCode !== "0")
    throw new Error("외교부 API가 오류를 돌려줬습니다.");

  const items: ApiItem[] = result.body?.items?.item ?? [];
  // 건수는 있는데 내용을 못 읽었으면 "경보 없음"으로 보지 않는다.
  if (items.length === 0 && Number(result.body?.totalCount) !== 0)
    throw new Error("외교부 API 응답 모양이 다릅니다.");

  return items
    .filter((item) => item.country_iso_alp2 === countryCode)
    .sort((a, b) => Number(b.alarm_lvl) - Number(a.alarm_lvl))
    .map((item) => ({
      level: LEVELS[item.alarm_lvl ?? ""] ?? "단계 정보 없음",
      region_text:
        item.remark?.trim() || item.region_ty || "지역 정보 없음",
      source_url: item.dang_map_download_url?.startsWith("https://")
        ? item.dang_map_download_url
        : MOFA_ALERT_PAGE,
    }));
}

// 새 값을 먼저 넣고 이전 값을 지운다. 넣기에 실패하면 이전 값이 남는다.
export async function saveAlerts(countryCode: string, alerts: NewAlert[]) {
  const admin = createAdminClient();
  const fetchedAt = new Date().toISOString();

  if (alerts.length > 0) {
    const { error } = await admin.from("risk_alerts").insert(
      alerts.map((alert) => ({
        ...alert,
        country_code: countryCode,
        fetched_at: fetchedAt,
      })),
    );
    if (error) throw new Error(`경보를 저장하지 못했습니다 (${error.code})`);
  }

  const { error } = await admin
    .from("risk_alerts")
    .delete()
    .eq("country_code", countryCode)
    .lt("fetched_at", fetchedAt);
  if (error) throw new Error(`이전 경보를 지우지 못했습니다 (${error.code})`);
}
