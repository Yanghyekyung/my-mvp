-- S4: 서버(서비스 키)만 위험지역 경보를 바꿀 수 있게 한다.
-- Supabase SQL Editor에 전체를 붙여 넣고 실행한다. 여러 번 실행해도 된다.
-- 로그인한 사용자의 권한(읽기만)은 그대로다.

grant select, insert, delete on public.risk_alerts to service_role;
