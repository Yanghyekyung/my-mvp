import { NextResponse, type NextRequest } from "next/server";
import { PENDING_TRIP_COOKIE } from "@/lib/pendingTrip";
import { createClient } from "@/lib/supabase/server";

// 구글 로그인 뒤 돌아오는 주소. 받은 code를 세션 쿠키로 바꾼다.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // 로그인 전에 만들기 화면에서 고른 값이 있으면 이어서 만든다 (/trips/resume).
      const pending = request.cookies.has(PENDING_TRIP_COOKIE);
      return NextResponse.redirect(
        new URL(pending ? "/trips/resume" : "/", request.url),
      );
    }
  }

  // 사용자가 취소했거나 교환에 실패한 경우
  return NextResponse.redirect(new URL("/login?error=1", request.url));
}
