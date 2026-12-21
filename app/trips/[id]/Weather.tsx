import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { forecastRange, pastWindows, todayInKorea } from "@/lib/trip";
import { fetchForecast, fetchPastAverage } from "@/lib/weather";
import { errorText, sub } from "@/app/_ui/tokens";
import { InfoRow } from "./ui";

// 고른 지역의 이름과 좌표. 지역이 없는 준비물 리스트는 나라의 대표 도시를 쓴다.
async function findPlace(countryCode: string, cityId: number | null) {
  const supabase = await createClient();
  const { data, error } = cityId
    ? await supabase
        .from("cities")
        .select("city_name:name_ko, lat, lon")
        .eq("id", cityId)
        .maybeSingle()
    : await supabase
        .from("countries")
        .select("city_name, lat, lon")
        .eq("code", countryCode)
        .maybeSingle();
  return error ? null : data;
}

// 화면에 보여 줄 상태를 만든다: 정상 / 도시 미등록 / 실패
async function loadWeather(
  countryCode: string,
  cityId: number | null,
  departOn: string,
  returnOn: string,
) {
  const place = await findPlace(countryCode, cityId);
  if (!place) return { status: "failed" as const };

  const { city_name: city, lat, lon } = place;
  if (!city || lat === null || lon === null)
    return { status: "no-city" as const };

  await io();
  const today = todayInKorea();
  const windows = pastWindows(departOn, returnOn, today);
  const range = forecastRange(departOn, returnOn, today);
  const log = (what: string) => (cause: unknown) => {
    console.error(`${what} 가져오기 실패:`, (cause as Error).message);
    return null;
  };

  // 평균과 예보는 따로 실패할 수 있다. 하나가 실패해도 다른 하나는 보여 준다.
  const [average, forecast] = await Promise.all([
    fetchPastAverage(lat, lon, windows).catch(log("날씨")),
    // 예보 범위 밖이면 부르지 않는다. 빈 목록은 "보여 줄 예보 없음"이다.
    range ? fetchForecast(lat, lon, range).catch(log("예보")) : [],
  ]);

  // windows는 최근 해부터 들어 있다.
  const years = `${windows.at(-1)!.start.slice(0, 4)}~${windows[0].start.slice(0, 4)}년`;
  return { status: "ok" as const, city, years, today, average, forecast };
}

export default async function Weather({
  countryCode,
  cityId,
  departOn,
  returnOn,
}: {
  countryCode: string;
  cityId: number | null;
  departOn: string;
  returnOn: string;
}) {
  const weather = await loadWeather(countryCode, cityId, departOn, returnOn);
  const name = "날씨";
  if (weather.status === "failed")
    return (
      <InfoRow
        name={name}
        nameIcon="partly_cloudy_day"
        headline="날씨를 불러오지 못했습니다"
        headlineAlert
      />
    );
  if (weather.status === "no-city")
    return (
      <InfoRow
        name={name}
        nameIcon="partly_cloudy_day"
        headline="도시 미등록 · 날씨를 볼 도시가 아직 없습니다."
      />
    );

  const { average } = weather;
  // 날씨는 과거 평균이라 "확인됨 / 기준이 불명확함" 판정을 붙이지 않는다 (S5).
  return (
    <InfoRow
      name={name}
      nameIcon="partly_cloudy_day"
      // 평균과 예보는 따로 실패할 수 있다. 평균이 없어도 예보는 보여 준다.
      headline={
        average
          ? `평균 최고 ${average.high.toFixed(1)}°C · 최저 ${average.low.toFixed(1)}°C`
          : "날씨를 불러오지 못했습니다"
      }
      headlineAlert={!average}
    >
      {average && (
        <>
          <p className="text-base">
            {weather.city} · 하루 평균 강수량 {average.rain.toFixed(1)}mm
          </p>
          <p className="text-sm" style={sub}>
            예보가 아니라 지난 5년 평균 ({weather.years} 같은 날짜 기준)
          </p>
        </>
      )}

      {weather.forecast === null ? (
        <p role="alert" className="text-base" style={errorText}>
          예보를 불러오지 못했습니다
        </p>
      ) : (
        weather.forecast.length > 0 && (
          <>
            <h3 className="text-base" style={{ fontWeight: 600 }}>
              {weather.city} 예보
            </h3>
            <ul className="flex flex-col" style={{ gap: 8 }}>
              {weather.forecast.map((day) => (
                <li key={day.date} className="text-base">
                  {day.date.slice(5)} · 최고 {day.high.toFixed(1)}°C · 최저{" "}
                  {day.low.toFixed(1)}°C · 강수 {day.rain.toFixed(1)}mm
                </li>
              ))}
            </ul>
            <p className="text-sm" style={sub}>
              {weather.today} 조회 · 예보는 바뀔 수 있습니다
              {weather.forecast.at(-1)!.date < returnOn &&
                ` · ${weather.forecast.at(-1)!.date.slice(5)} 뒤의 날짜는 아직 예보가 없습니다`}
            </p>
          </>
        )
      )}

      <p className="text-sm" style={sub}>
        출처:{" "}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Open-Meteo.com
        </a>{" "}
        (
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          CC BY 4.0
        </a>
        ) · 평균은 이 서비스에서 계산
      </p>
    </InfoRow>
  );
}
