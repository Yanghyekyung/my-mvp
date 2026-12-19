-- 예시 데이터 한 번에 지우기 (example_trips.sql로 넣은 6개만)
-- 실행 방법: Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다. 이메일은 필요 없다.
-- 체크(checks)는 체크리스트를 지우면 함께 지워진다. 내가 직접 만든 체크리스트는 지우지 않는다.
-- 이 파일은 trips에서 id가 e0000000-0000-4000-8000-00000000000N 꼴인 행만 지운다.

begin;

-- 혹시 예시 체크리스트에 남긴 사용 기록(events)이 있으면 함께 지운다. (보통은 0줄)
delete from public.events
where trip_id::text like 'e0000000-0000-4000-8000-00000000000_';

delete from public.trips
where id::text like 'e0000000-0000-4000-8000-00000000000_';

commit;

-- 확인: 0이 나오면 모두 지워진 것 (checks도 0)
select
  (select count(*) from public.trips
    where id::text like 'e0000000-0000-4000-8000-00000000000_') as 남은_예시_체크리스트,
  (select count(*) from public.checks
    where trip_id::text like 'e0000000-0000-4000-8000-00000000000_') as 남은_예시_체크;
