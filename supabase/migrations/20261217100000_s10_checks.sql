-- S10: 체크한 항목(checks)
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다.

begin;

-- 행이 있으면 체크한 것, 없으면 안 한 것이다.
create table public.checks (
  trip_id uuid not null references public.trips (id) on delete cascade,
  item_key text not null check (item_key in (
    'risk', 'weather', 'entry', 'arrival_card',
    'plug', 'restriction_medicine', 'restriction_food',
    'passport', 'flight_ticket', 'hotel_booking', 'insurance',
    'card', 'cash', 'charger', 'roaming'
  )),
  checked_at timestamptz not null default now(),
  primary key (trip_id, item_key)
);

-- 권한 1: RLS를 켠다. 정책이 없는 동작은 모두 막힌다.
alter table public.checks enable row level security;

-- 권한 2: 로그인한 사용자는 읽기·넣기·지우기만. 체크 시각은 DB가 채운다.
revoke all on public.checks from anon, authenticated;
grant select, delete on public.checks to authenticated;
grant insert (trip_id, item_key) on public.checks to authenticated;

-- 내가 만든 체크리스트의 체크만 다룬다.
create policy "checks_read_own" on public.checks
  for select to authenticated
  using (exists (
    select 1 from public.trips t
    where t.id = checks.trip_id and t.user_id = (select auth.uid())
  ));

create policy "checks_insert_own" on public.checks
  for insert to authenticated
  with check (exists (
    select 1 from public.trips t
    where t.id = checks.trip_id and t.user_id = (select auth.uid())
  ));

create policy "checks_delete_own" on public.checks
  for delete to authenticated
  using (exists (
    select 1 from public.trips t
    where t.id = checks.trip_id and t.user_id = (select auth.uid())
  ));

commit;

-- 확인: 3줄(DELETE, INSERT, SELECT)이 나오면 성공
select policyname, cmd from pg_policies
where schemaname = 'public' and tablename = 'checks'
order by cmd;
