import { NextResponse, type NextRequest } from "next/server";
import { createTripFor } from "@/lib/createTrip";
import { PENDING_TRIP_COOKIE, parsePendingTrip } from "@/lib/pendingTrip";
import { createClient } from "@/lib/supabase/server";

// 로그인 전에 만들기 화면에서 고른 값으로, 로그인한 뒤 준비물 리스트를 만든다 (2026-12-21).
// 구글에서 돌아오는 /auth/callback이 쿠키(pending_trip)가 있으면 여기로 보낸다.
// 로그인한 요청이어야 하므로 proxy.ts의 공개 주소에 넣지 않는다.
export async function GET(request: NextRequest) {
  const pending = parsePendingTrip(
    request.cookies.get(PENDING_TRIP_COOKIE)?.value,
  );

  // 쿠키는 한 번 쓰면 지운다. 새로고침해도 같은 리스트가 또 만들어지지 않게 한다.
  const go = (to: string, tripId?: string) => {
    const response = NextResponse.redirect(new URL(to, request.url));
    response.cookies.set(PENDING_TRIP_COOKIE, "", { maxAge: 0, path: "/" });
    // 바로 이어지는 첫 화면은 "다시 열기"로 세지 않는다 (LogReopen.tsx).
    if (tripId) response.cookies.set("new_trip", tripId, { maxAge: 60, path: "/" });
    return response;
  };

  if (!pending) return go("/");
  const supabase = await createClient();
  const result = await createTripFor(supabase, pending);
  if ("error" in result) return go("/trips/new?failed=1");
  return go(`/trips/${result.id}`, result.id);
}
