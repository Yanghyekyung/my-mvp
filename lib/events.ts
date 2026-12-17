import type { createClient } from "@/lib/supabase/server";

// 지표용 기록 한 줄 (decisions.md D13).
// 실패해도 본래 동작은 계속해야 하므로 오류를 올리지 않는다.
export async function logEvent(
  supabase: Awaited<ReturnType<typeof createClient>>,
  tripId: string,
  type: "create" | "check" | "uncheck" | "reopen" | "source_click",
  itemKey?: string,
) {
  const { error } = await supabase
    .from("events")
    .insert({ trip_id: tripId, type, item_key: itemKey ?? null });
  if (error) console.error("events 기록 실패:", error.code);
}
