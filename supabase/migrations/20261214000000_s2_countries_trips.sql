-- S2: 나라 목록(countries)과 내 체크리스트(trips)
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다.

begin;

create table public.countries (
  code text primary key,
  name_ko text not null,
  -- 도시와 좌표는 S5(날씨)에서 채운다.
  city_name text,
  lat double precision,
  lon double precision
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  country_code text not null references public.countries (code),
  depart_on date not null,
  return_on date not null,
  created_at timestamptz not null default now(),
  constraint trips_return_after_depart check (return_on >= depart_on)
);

create index trips_user_id_idx on public.trips (user_id);

-- 권한 1: 표마다 RLS를 켠다. 정책이 없는 동작은 모두 막힌다.
alter table public.countries enable row level security;
alter table public.trips enable row level security;

-- 권한 2: 로그인한 사용자에게 필요한 동작만 연다. 로그인하지 않으면 아무것도 못 한다.
revoke all on public.countries, public.trips from anon, authenticated;
grant select on public.countries to authenticated;
grant select, insert on public.trips to authenticated;

-- 나라 목록: 로그인한 사람은 읽기만
create policy "countries_read_signed_in" on public.countries
  for select to authenticated
  using (true);

-- 체크리스트: 만든 사람만 읽고 만든다
create policy "trips_read_own" on public.trips
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "trips_insert_own" on public.trips
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

insert into public.countries (code, name_ko) values
  ('JP', '일본'),
  ('CN', '중국'),
  ('TW', '대만'),
  ('HK', '홍콩'),
  ('VN', '베트남'),
  ('TH', '태국'),
  ('PH', '필리핀'),
  ('SG', '싱가포르'),
  ('MY', '말레이시아'),
  ('ID', '인도네시아'),
  ('US', '미국'),
  ('GB', '영국'),
  ('FR', '프랑스'),
  ('DE', '독일'),
  ('IT', '이탈리아'),
  ('ES', '스페인'),
  ('CH', '스위스'),
  ('TR', '튀르키예'),
  ('AU', '호주');

commit;
