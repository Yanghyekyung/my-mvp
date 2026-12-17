-- S14: 체크리스트 삭제 권한
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다.
-- 체크 기록(checks)은 외래 키의 on delete cascade로 함께 지워진다.

begin;

grant delete on public.trips to authenticated;

-- 내가 만든 체크리스트만 지운다.
create policy "trips_delete_own" on public.trips
  for delete to authenticated
  using ((select auth.uid()) = user_id);

commit;

-- 확인: 3줄(DELETE, INSERT, SELECT)이 나오면 성공
select policyname, cmd from pg_policies
where schemaname = 'public' and tablename = 'trips'
order by cmd;
