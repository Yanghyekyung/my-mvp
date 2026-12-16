-- S5: 날씨를 조회할 대표 도시와 좌표 (일본·중국·태국)
-- Supabase SQL Editor에 전체를 붙여 넣고 실행한다. 여러 번 실행해도 된다.
-- 좌표는 Open-Meteo geocoding API에서 확인했다. 권한은 바뀌지 않는다.

begin;

update public.countries set city_name = '도쿄', lat = 35.6895, lon = 139.6917 where code = 'JP';
update public.countries set city_name = '상하이', lat = 31.2222, lon = 121.4581 where code = 'CN';
update public.countries set city_name = '방콕', lat = 13.7540, lon = 100.5014 where code = 'TH';

commit;
