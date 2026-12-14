import "server-only";
import { createClient } from "@supabase/supabase-js";

// 서버 전용. 이 키는 RLS를 건너뛰므로 화면 코드에서 쓰지 않는다.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
