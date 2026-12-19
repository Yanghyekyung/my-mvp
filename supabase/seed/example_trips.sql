-- 예시 데이터: 핵심 화면(/trips 내 목록, /trips/[id] 체크리스트)을 확인하기 위한 체크리스트 6개
-- 표 구조는 바꾸지 않는다. trips와 checks에만 행을 넣는다.
-- 실행 방법: Supabase SQL Editor에 붙여 넣고, 아래 한 줄(내 이메일)만 고친 뒤 한 번 실행한다.
-- 지우는 방법: supabase/seed/example_trips_delete.sql
--
-- 예시 체크리스트는 id가 e0000000-0000-4000-8000-00000000000N 꼴이라 지울 때 이 id만 골라 지운다.
-- 내가 직접 만든 체크리스트는 건드리지 않는다.
--
-- ※ 이 파일을 GitHub에 올려도 되도록 이메일은 적어 두지 않았다.
--   Supabase에 붙여 넣은 뒤에만 이메일을 고치고, 고친 내용은 저장하거나 올리지 않는다.

do $$
declare
  -- ↓↓↓ 여기만 고친다: 구글 로그인에 쓰는 내 이메일 (따옴표는 그대로 둔다)
  v_email constant text := '여기에_내_이메일';
  -- ↑↑↑
  v_user uuid;
  v_all constant text[] := array[
    'risk', 'weather', 'entry', 'arrival_card',
    'plug', 'restriction_medicine', 'restriction_food',
    'passport', 'flight_ticket', 'hotel_booking', 'insurance',
    'card', 'cash', 'charger', 'roaming'
  ];
begin
  select id into v_user from auth.users where lower(email) = lower(v_email);
  if v_user is null then
    raise exception '이메일 "%" 로 가입한 사용자가 없습니다. v_email 줄을 고쳤는지, 앱에 한 번 로그인했는지 확인하세요.', v_email;
  end if;

  -- 이미 넣은 예시가 있으면 먼저 지우고 다시 넣는다. (체크는 함께 지워진다)
  delete from public.trips where id::text like 'e0000000-0000-4000-8000-00000000000_';

  -- 1) 이미 출발한 체크리스트 (출발일이 지난 상태)
  -- 2) 곧 출발 + 대부분 체크 (예보가 보이는 범위)
  -- 3) 지역을 고르지 않은 예전 방식(city_id 없음) -> 상하이 대표 도시를 쓴다
  -- 4) 반입 제한 음식이 "기준이 불명확함"인 나라(베트남) + 체크 적음
  -- 5) 체크가 하나도 없는 체크리스트
  -- 6) 15개 모두 체크한 체크리스트
  insert into public.trips (id, user_id, country_code, city_id, depart_on, return_on)
  select v.id::uuid, v_user, v.country_code,
         (select c.id from public.cities c
           where c.country_code = v.country_code and c.name_ko = v.city_name),
         v.depart_on::date, v.return_on::date
  from (values
    ('e0000000-0000-4000-8000-000000000001', 'HK', '홍콩',  '2026-12-17', '2026-12-21'),
    ('e0000000-0000-4000-8000-000000000002', 'JP', '도쿄',  '2026-12-23', '2026-12-27'),
    ('e0000000-0000-4000-8000-000000000003', 'CN', null,    '2027-01-05', '2027-01-09'),
    ('e0000000-0000-4000-8000-000000000004', 'VN', '다낭',  '2027-01-10', '2027-01-15'),
    ('e0000000-0000-4000-8000-000000000005', 'FR', '파리',  '2027-03-01', '2027-03-08'),
    ('e0000000-0000-4000-8000-000000000006', 'TH', '방콕',  '2027-02-14', '2027-02-20')
  ) as v(id, country_code, city_name, depart_on, return_on);

  insert into public.checks (trip_id, item_key)
  select c.trip_id::uuid, k
  from (values
    -- 1) 홍콩: 6개
    ('e0000000-0000-4000-8000-000000000001',
      array['passport', 'flight_ticket', 'hotel_booking', 'insurance', 'card', 'plug']),
    -- 2) 도쿄: 12개 (현금·충전기·로밍만 남김)
    ('e0000000-0000-4000-8000-000000000002',
      array['risk', 'weather', 'entry', 'arrival_card', 'plug', 'restriction_medicine',
            'restriction_food', 'passport', 'flight_ticket', 'hotel_booking', 'insurance', 'card']),
    -- 3) 상하이: 5개
    ('e0000000-0000-4000-8000-000000000003',
      array['risk', 'entry', 'passport', 'flight_ticket', 'hotel_booking']),
    -- 4) 다낭: 3개
    ('e0000000-0000-4000-8000-000000000004',
      array['risk', 'weather', 'entry']),
    -- 5) 파리: 0개 (행을 넣지 않는다)
    -- 6) 방콕: 15개 전부
    ('e0000000-0000-4000-8000-000000000006', v_all)
  ) as c(trip_id, keys), unnest(c.keys) as k;

  raise notice '예시 체크리스트 6개를 넣었습니다. (사용자 %)', v_user;
end
$$;

-- 확인: 6줄이 나오고 확인한 개수가 6, 12, 5, 3, 0, 15가 나오면 성공 (출발일 순)
select t.depart_on, t.return_on, co.name_ko as country, ci.name_ko as city,
       (select count(*) from public.checks k where k.trip_id = t.id) as checked
from public.trips t
join public.countries co on co.code = t.country_code
left join public.cities ci on ci.id = t.city_id
where t.id::text like 'e0000000-0000-4000-8000-00000000000_'
order by t.depart_on;
