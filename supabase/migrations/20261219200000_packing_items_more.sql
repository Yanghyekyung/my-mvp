-- 기본 준비물에 상비약(first_aid), 세면도구·화장품(toiletries), 옷·신발(clothes) 추가
-- checks와 events 표의 item_key 허용 목록에 세 값을 더한다.
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다. 기존 기록은 지우지 않는다.

begin;

alter table public.checks drop constraint checks_item_key_check;
alter table public.checks add constraint checks_item_key_check check (item_key in (
  'risk', 'weather', 'entry', 'arrival_card',
  'plug', 'restriction_medicine', 'restriction_food',
  'passport', 'flight_ticket', 'hotel_booking', 'insurance',
  'card', 'cash', 'charger', 'roaming',
  'duty_free',
  'first_aid', 'toiletries', 'clothes'
));

alter table public.events drop constraint events_item_key_check;
alter table public.events add constraint events_item_key_check check (item_key in (
  'risk', 'weather', 'entry', 'arrival_card',
  'plug', 'restriction_medicine', 'restriction_food',
  'passport', 'flight_ticket', 'hotel_booking', 'insurance',
  'card', 'cash', 'charger', 'roaming',
  'duty_free',
  'first_aid', 'toiletries', 'clothes'
));

commit;

-- 확인: 두 줄이 나오고 각 줄 끝에 'first_aid', 'toiletries', 'clothes'가 보이면 성공
select conrelid::regclass as table_name, pg_get_constraintdef(oid) as definition
from pg_constraint
where conname in ('checks_item_key_check', 'events_item_key_check');
