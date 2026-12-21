import { logEvent } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";
import { checkDates, todayInKorea } from "@/lib/trip";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const SAVE_FAILED = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

// 만들기 화면의 "만들기"와 로그인 뒤 이어서 만들기(/trips/resume)가 함께 쓴다.
// 로그인한 supabase 클라이언트를 받는다. user_id는 DB가 로그인한 사용자로 채운다.
export async function createTripFor(
  supabase: Supabase,
  input: {
    countryCode: string;
    cityId: string;
    departOn: string;
    returnOn: string;
  },
): Promise<{ id: string } | { error: string }> {
  const { countryCode, cityId, departOn, returnOn } = input;

  if (!countryCode) return { error: "목적지를 골라 주세요." };
  const dateError = checkDates(departOn, returnOn, todayInKorea());
  if (dateError) return { error: dateError };

  // 목록(countries 표)에 있는 나라만 받는다.
  const { data: country, error: countryError } = await supabase
    .from("countries")
    .select("code")
    .eq("code", countryCode)
    .maybeSingle();
  if (countryError) return { error: SAVE_FAILED };
  if (!country) return { error: "목적지를 골라 주세요." };

  // 지역 목록이 있는 나라는 그 나라의 지역을 골라야 한다.
  const { data: cities, error: cityError } = await supabase
    .from("cities")
    .select("id")
    .eq("country_code", countryCode);
  if (cityError) return { error: SAVE_FAILED };
  if (cities.length > 0 && !cities.some((city) => String(city.id) === cityId))
    return { error: "지역을 골라 주세요." };

  const { data: trip, error } = await supabase
    .from("trips")
    .insert({
      country_code: countryCode,
      city_id: cities.length > 0 ? Number(cityId) : null,
      depart_on: departOn,
      return_on: returnOn,
    })
    .select("id")
    .single();
  if (error) return { error: SAVE_FAILED };

  await logEvent(supabase, trip.id, "create");
  return { id: trip.id };
}
