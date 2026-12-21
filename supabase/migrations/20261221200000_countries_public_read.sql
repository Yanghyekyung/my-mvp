-- 로그인 전에도 만들기 화면(/trips/new)에서 나라·지역 목록을 읽게 한다 (2026-12-21).
-- 나라 이름과 대표 도시 이름·좌표뿐이라 비밀이 아니다. 쓰기 권한은 그대로 없다.
-- Supabase 대시보드의 SQL Editor에서 직접 실행한다. 실행하기 전에는 로그인하지 않은 사람의
-- 만들기 화면에 "나라 목록을 불러오지 못했습니다"가 보인다.

grant select on public.countries to anon;
grant select on public.cities to anon;

create policy "countries_read_anon" on public.countries
  for select to anon
  using (true);

create policy "cities_read_anon" on public.cities
  for select to anon
  using (true);
