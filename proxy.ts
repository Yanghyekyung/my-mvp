import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 로그인하지 않아도 열 수 있는 주소
// `/`는 로그아웃한 사람에게 랜딩이다. 로그인한 사람의 `/`는 아래에서 `/home`(메인)으로 넘긴다.
// `/trips/new`(만들기 화면)는 로그인 전에도 열린다. "만들기"를 누를 때 로그인을 안내한다 (2026-12-21).
const PUBLIC_PATHS = ["/", "/intro", "/trips/new", "/login", "/auth/callback"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  let authHeaders: Record<string, string> = {};

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          authHeaders = { ...authHeaders, ...headers };
          Object.entries(authHeaders).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // 쿠키의 토큰을 검증하고, 만료됐으면 갱신한다.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  let target: string | null = null;
  if (!signedIn && !PUBLIC_PATHS.includes(pathname)) target = "/login";
  if (signedIn && pathname === "/login") target = "/";

  // 로그인한 사람의 `/`는 주소는 그대로 두고 메인 화면(/home)을 보여 준다.
  const rewriteTo = signedIn && pathname === "/" ? "/home" : null;
  if (!target && !rewriteTo) return response;

  const next = target
    ? NextResponse.redirect(new URL(target, request.url))
    : NextResponse.rewrite(new URL(rewriteTo!, request.url), { request });
  response.cookies.getAll().forEach((cookie) => next.cookies.set(cookie));
  Object.entries(authHeaders).forEach(([key, value]) =>
    next.headers.set(key, value),
  );
  return next;
}

export const config = {
  // 그림 파일(공유 미리보기 이미지 등)은 로그인 없이 열려야 한다.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp)$).*)",
  ],
};
