"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logEvent } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";
import { checkDates, ITEM_KEYS, todayInKorea } from "@/lib/trip";

export type TripFormState = { error: string | null };

const SAVE_FAILED = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

export async function createTrip(
  _previous: TripFormState,
  formData: FormData,
): Promise<TripFormState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  const countryCode = String(formData.get("country_code") ?? "");
  const cityId = String(formData.get("city_id") ?? "");
  const departOn = String(formData.get("depart_on") ?? "");
  const returnOn = String(formData.get("return_on") ?? "");

  if (!countryCode) return { error: "목적지를 골라 주세요." };
  const dateError = checkDates(departOn, returnOn, todayInKorea());
  if (dateError) return { error: dateError };

  // 목록(19개)에 있는 나라만 받는다.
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

  // user_id는 DB가 로그인한 사용자로 채운다.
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
  // 바로 이어지는 첫 화면은 "다시 열기"로 세지 않는다 (LogReopen.tsx).
  (await cookies()).set("new_trip", trip.id, { maxAge: 60, path: "/" });
  redirect(`/trips/${trip.id}`);
}

// 체크하면 행을 넣고, 해제하면 지운다. 실패하면 화면이 원래대로 되돌린다.
export async function setCheck(
  tripId: string,
  itemKey: string,
  checked: boolean,
): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims || !ITEM_KEYS.includes(itemKey)) return { ok: false };

  // 남의 체크리스트는 RLS가 막는다.
  const { error } = checked
    ? await supabase
        .from("checks")
        .upsert(
          { trip_id: tripId, item_key: itemKey },
          { onConflict: "trip_id,item_key", ignoreDuplicates: true },
        )
    : await supabase
        .from("checks")
        .delete()
        .eq("trip_id", tripId)
        .eq("item_key", itemKey);
  if (error) return { ok: false };
  await logEvent(supabase, tripId, checked ? "check" : "uncheck", itemKey);
  return { ok: true };
}

export async function logReopen(tripId: string) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  // 남의 체크리스트는 RLS가 막는다.
  if (auth?.claims) await logEvent(supabase, tripId, "reopen");
}

export async function logSourceClick(tripId: string, itemKey: string) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  // 출처를 기록하는 항목은 이 셋뿐이다 (slices.md S9).
  if (auth?.claims && ["risk", "entry", "arrival_card"].includes(itemKey))
    await logEvent(supabase, tripId, "source_click", itemKey);
}

// 체크 기록은 DB가 함께 지운다. 남의 체크리스트는 RLS가 막는다.
export async function deleteTrip(tripId: string): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return { ok: false };

  const { data, error } = await supabase
    .from("trips")
    .delete()
    .eq("id", tripId)
    .select("id");
  if (error) return { ok: false };

  // 목록을 다시 그리고, 방문했던 화면도 다시 읽게 한다.
  revalidatePath("/trips");
  // 지워진 줄이 없으면 실패로 알린다.
  return { ok: data.length > 0 };
}

export async function signOut() {
  const supabase = await createClient();
  // 이 브라우저만 로그아웃한다. 다른 기기의 로그인은 그대로 둔다.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
