"use server";

import { refresh, revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logEvent } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";
import {
  checkCustomLabel,
  checkDates,
  ITEM_KEYS,
  MAX_CUSTOM_ITEMS,
  todayInKorea,
} from "@/lib/trip";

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

// 날짜만 고친다. 검사는 만들 때와 같되, 지난 출발일은 그대로 둘 수 있다.
// 남의 체크리스트는 RLS가 막는다.
export async function updateDates(
  tripId: string,
  departOn: string,
  returnOn: string,
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  // 저장된 출발일은 화면이 보낸 값이 아니라 DB에서 읽는다.
  const { data: saved, error: readError } = await supabase
    .from("trips")
    .select("depart_on")
    .eq("id", tripId)
    .maybeSingle();
  if (readError || !saved) return { error: SAVE_FAILED };
  const dateError = checkDates(
    departOn,
    returnOn,
    todayInKorea(),
    saved.depart_on as string,
  );
  if (dateError) return { error: dateError };

  const { data, error } = await supabase
    .from("trips")
    .update({ depart_on: departOn, return_on: returnOn })
    .eq("id", tripId)
    .select("id");
  // 고쳐진 줄이 없어도 실패다.
  if (error || data.length === 0) return { error: SAVE_FAILED };

  // 날짜, 체류 일수, 날씨를 다시 그린다.
  refresh();
  return { error: null };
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

export type CustomItem = { id: string; label: string; checked: boolean };

// 내가 직접 추가하는 항목. 남의 체크리스트는 RLS가 막는다.
export async function addCustomItem(
  tripId: string,
  rawLabel: string,
): Promise<{ item: CustomItem } | { error: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return { error: SAVE_FAILED };

  const label = rawLabel.trim();
  const labelError = checkCustomLabel(label);
  if (labelError) return { error: labelError };

  const { count, error: countError } = await supabase
    .from("custom_items")
    .select("id", { count: "exact", head: true })
    .eq("trip_id", tripId);
  if (countError || count === null) return { error: SAVE_FAILED };
  if (count >= MAX_CUSTOM_ITEMS)
    return { error: `직접 추가는 ${MAX_CUSTOM_ITEMS}개까지 할 수 있습니다.` };

  const { data, error } = await supabase
    .from("custom_items")
    .insert({ trip_id: tripId, label })
    .select("id, label, checked")
    .single<CustomItem>();
  if (error || !data) return { error: SAVE_FAILED };
  return { item: data };
}

export async function setCustomChecked(
  id: string,
  checked: boolean,
): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return { ok: false };
  const { data, error } = await supabase
    .from("custom_items")
    .update({ checked })
    .eq("id", id)
    .select("id");
  // 바뀐 줄이 없어도 실패다.
  return { ok: !error && data.length > 0 };
}

export async function renameCustomItem(
  id: string,
  rawLabel: string,
): Promise<{ label: string } | { error: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return { error: SAVE_FAILED };

  const label = rawLabel.trim();
  const labelError = checkCustomLabel(label);
  if (labelError) return { error: labelError };

  const { data, error } = await supabase
    .from("custom_items")
    .update({ label })
    .eq("id", id)
    .select("label");
  // 바뀐 줄이 없어도 실패다.
  if (error || data.length === 0) return { error: SAVE_FAILED };
  return { label: data[0].label };
}

export async function deleteCustomItem(id: string): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return { ok: false };
  const { data, error } = await supabase
    .from("custom_items")
    .delete()
    .eq("id", id)
    .select("id");
  return { ok: !error && data.length > 0 };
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
