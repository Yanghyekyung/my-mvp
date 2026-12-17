-- S12: 사용 기록(events) (decisions.md D13)
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다.

begin;

create table public.events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  -- 체크리스트를 지워도 지표를 셀 수 있게 기록은 남긴다.
  trip_id uuid references public.trips (id) on delete set null,
  -- source_click은 S9에서 쓴다.
  type text not null check (type in (
    'create', 'check', 'uncheck', 'reopen', 'source_click'
  )),
  item_key text check (item_key in (
    'risk', 'weather', 'entry', 'arrival_card',
    'plug', 'restriction_medicine', 'restriction_food',
    'passport', 'flight_ticket', 'hotel_booking', 'insurance',
    'card', 'cash', 'charger', 'roaming'
  )),
  created_at timestamptz not null default now()
);

-- 권한 1: RLS를 켠다.
alter table public.events enable row level security;

-- 권한 2: 로그인한 사용자는 넣기만. 읽기·수정·삭제는 못 한다.
-- 사용자 ID와 시각은 DB가 채운다.
revoke all on public.events from anon, authenticated;
grant insert (trip_id, type, item_key) on public.events to authenticated;

-- 내가 만든 체크리스트의 기록만 넣는다.
create policy "events_insert_own" on public.events
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.trips t
      where t.id = events.trip_id and t.user_id = (select auth.uid())
    )
  );

commit;

-- 확인: events_insert_own | INSERT 1줄이 나오면 성공
select policyname, cmd from pg_policies
where schemaname = 'public' and tablename = 'events';
