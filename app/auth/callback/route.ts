import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 구글 로그인 뒤 돌아오는 주소. 받은 code를 세션 쿠키로 바꾼다.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/", request.url));
  }

  // 사용자가 취소했거나 교환에 실패한 경우
  return NextResponse.redirect(new URL("/login?error=1", request.url));
}
