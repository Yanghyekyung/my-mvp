import "server-only";
import { FORECAST_DAYS } from "@/lib/trip";

// Open-Meteo 과거 기록. 키 없이 쓰고, 비영리·하루 1만 건 미만 조건이다 (decisions.md D10).
const API = "https://archive-api.open-meteo.com/v1/archive";

const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

// 구간마다 하루 값을 받아 모두 평균 낸다. 하나라도 실패하면 예외를 던진다.
export async function fetchPastAverage(
  lat: number,
  lon: number,
  windows: { start: string; end: string }[],
) {
  const days = await Promise.all(
    windows.map(async ({ start, end }) => {
      const query = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lon),
        start_date: start,
        end_date: end,
        daily: "temperature_2m_max,temperature_2m_min,precipitation_sum",
        timezone: "auto",
      });
      const response = await fetch(`${API}?${query}`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error(`Open-Meteo 응답 ${response.status}`);
      return (await response.json()).daily;
    }),
  );

  // 값이 빈 날(null)은 빼고 평균 낸다.
  const pick = (name: string) => {
    const values = days
      .flatMap((daily) => daily?.[name] ?? [])
      .filter((value): value is number => typeof value === "number");
    if (values.length === 0) throw new Error("Open-Meteo에 값이 없습니다.");
    return average(values);
  };

  return {
    high: pick("temperature_2m_max"),
    low: pick("temperature_2m_min"),
    rain: pick("precipitation_sum"),
  };
}

const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

// from~to 날짜의 하루 예보. 값이 빈 날은 뺀다. 실패하면 예외를 던진다.
export async function fetchForecast(
  lat: number,
  lon: number,
  { from, to }: { from: string; to: string },
) {
  const query = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum",
    forecast_days: String(FORECAST_DAYS),
    timezone: "auto",
  });
  const response = await fetch(`${FORECAST_API}?${query}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Open-Meteo 응답 ${response.status}`);
  const { daily } = await response.json();
  if (!Array.isArray(daily?.time))
    throw new Error("Open-Meteo 응답 모양이 다릅니다.");

  return (daily.time as string[])
    .map((date, i) => ({
      date,
      high: daily.temperature_2m_max?.[i] as number | null | undefined,
      low: daily.temperature_2m_min?.[i] as number | null | undefined,
      rain: daily.precipitation_sum?.[i] as number | null | undefined,
    }))
    .filter((day) => day.date >= from && day.date <= to)
    .flatMap(({ date, high, low, rain }) =>
      typeof high === "number" &&
      typeof low === "number" &&
      typeof rain === "number"
        ? [{ date, high, low, rain }]
        : [],
    );
}
