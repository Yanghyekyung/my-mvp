-- 내가 직접 추가한 항목의 이름 고치기 권한
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다. 지우는 명령은 없다.
-- 고치는 행이 내 것인지는 이미 있는 정책(custom_items_update_own)이 확인한다.

begin;

grant update (label) on public.custom_items to authenticated;

commit;

-- 확인: update 권한이 있는 칼럼 2줄(checked, label)이 나오면 성공
select column_name, privilege_type
from information_schema.column_privileges
where table_schema = 'public' and table_name = 'custom_items'
  and grantee = 'authenticated' and privilege_type = 'UPDATE'
order by column_name;
