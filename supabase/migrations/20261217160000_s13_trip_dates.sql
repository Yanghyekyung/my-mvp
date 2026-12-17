-- S13: 출발일·귀국일 고치기 권한
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다.

begin;

-- 날짜 두 칸만 고칠 수 있다. 목적지와 주인은 고칠 수 없다.
grant update (depart_on, return_on) on public.trips to authenticated;

-- 내가 만든 체크리스트만 고친다.
create policy "trips_update_own" on public.trips
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;

-- 확인: 4줄(DELETE, INSERT, SELECT, UPDATE)이 나오면 성공
select policyname, cmd from pg_policies
where schemaname = 'public' and tablename = 'trips'
order by cmd;
