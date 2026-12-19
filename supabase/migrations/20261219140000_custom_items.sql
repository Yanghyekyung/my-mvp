-- 내가 직접 추가한 체크리스트 항목(custom_items)
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다. 지우는 명령은 없다.
-- 체크리스트(trips)를 지우면 그 안의 내 항목도 on delete cascade로 함께 지워진다.

begin;

create table public.custom_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 50),
  checked boolean not null default false,
  created_at timestamptz not null default now()
);

create index custom_items_trip_id_idx on public.custom_items (trip_id);

-- 권한 1: RLS를 켠다. 정책이 없는 동작은 모두 막힌다.
alter table public.custom_items enable row level security;

-- 권한 2: 로그인한 사용자는 읽기·추가·체크 바꾸기·지우기만. 이름은 추가할 때만 정한다.
revoke all on public.custom_items from anon, authenticated;
grant select, delete on public.custom_items to authenticated;
grant insert (trip_id, label) on public.custom_items to authenticated;
grant update (checked) on public.custom_items to authenticated;

-- 내가 만든 체크리스트의 항목만 다룬다.
create policy "custom_items_read_own" on public.custom_items
  for select to authenticated
  using (exists (
    select 1 from public.trips t
    where t.id = custom_items.trip_id and t.user_id = (select auth.uid())
  ));

create policy "custom_items_insert_own" on public.custom_items
  for insert to authenticated
  with check (exists (
    select 1 from public.trips t
    where t.id = custom_items.trip_id and t.user_id = (select auth.uid())
  ));

create policy "custom_items_update_own" on public.custom_items
  for update to authenticated
  using (exists (
    select 1 from public.trips t
    where t.id = custom_items.trip_id and t.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.trips t
    where t.id = custom_items.trip_id and t.user_id = (select auth.uid())
  ));

create policy "custom_items_delete_own" on public.custom_items
  for delete to authenticated
  using (exists (
    select 1 from public.trips t
    where t.id = custom_items.trip_id and t.user_id = (select auth.uid())
  ));

commit;

-- 확인: 4줄(DELETE, INSERT, SELECT, UPDATE)이 나오면 성공
select policyname, cmd from pg_policies
where schemaname = 'public' and tablename = 'custom_items'
order by cmd;
