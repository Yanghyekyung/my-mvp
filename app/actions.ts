"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkDates, todayInKorea } from "@/lib/trip";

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

  // user_id는 DB가 로그인한 사용자로 채운다.
  const { data: trip, error } = await supabase
    .from("trips")
    .insert({
      country_code: countryCode,
      depart_on: departOn,
      return_on: returnOn,
    })
    .select("id")
    .single();
  if (error) return { error: SAVE_FAILED };

  redirect(`/trips/${trip.id}`);
}

export async function signOut() {
  const supabase = await createClient();
  // 이 브라우저만 로그아웃한다. 다른 기기의 로그인은 그대로 둔다.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
