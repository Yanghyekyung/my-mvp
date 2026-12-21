-- [추후 스펙] 나라별 자료 1차 묶음 (2026-12-20 조사): 오스트리아·체코·헝가리·네덜란드·그리스·포르투갈
-- 이번 스펙(2026-12-21)에서는 실행하지 않는다. 나라 목록·도시는 20261221100000_all_countries.sql이 넣는다.
-- 그 파일을 먼저 실행한 뒤에만 실행할 수 있다(나라가 없으면 오류).
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다. 다시 실행해도 겹치지 않는다. 지우는 명령은 없다.
--
-- 확인한 것 (한국 일반여권·관광, 확인일 2026-12-20)
--  - 입국(무비자 일수): 외교부 해외안전여행 "사증면제" 페이지 (2026.11월 기준) 6개 나라 줄을 원문으로 읽었다.
--  - 변환 플러그: 위키피디아 표에서 오스트리아·체코·헝가리·그리스 줄을 원문으로 읽었다.
--    포르투갈·네덜란드는 표 원문을 읽지 못해 넣지 않았다.
--  - 의약품 반입: 오스트리아(재무부 세관)·체코(외교부)·헝가리(세관청 NAV)·네덜란드(정부 포털) 페이지를 읽었다.
--    포르투갈·그리스는 공식 원문을 찾지 못해 넣지 않았다. 화면에 "자료 없음"으로 나온다.
--  - 솅겐 공통 규정(음식 반입, 여권 유효기간, EES 국경 등록)은 기존 프랑스·독일 줄과 같은 출처·같은 내용을 넣었다.
--    (각각 2026-12-16, 2026-12-19, 2026-12-17에 원문을 읽고 넣은 값이다.)
--  - 여행경보: 새 나라는 지역별로 정리한 표가 없어서 나라 전체 경보가 그대로 나온다.

begin;

-- 입국 (외교부 사증면제 페이지, 일반여권 칸)
insert into public.country_info
  (country_code, kind, value_text, detail_text, stay_days, apply_url, source_name, source_url, is_official, checked_on)
select v.country_code, 'entry', '무비자', v.detail, 90, null,
  '외교부 해외안전여행 (2026년 11월 기준)',
  'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, date '2026-12-20'
from (values
  ('AT', '90일 (솅겐 지역 전체에서 최근 180일 중 90일, 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음'),
  ('CZ', '90일 (솅겐 지역 전체에서 최근 180일 중 90일, 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음'),
  ('HU', '외교부 안내에는 최대 180일 무비자 체류 가능(솅겐 90일 + 양자 협정 90일)이라고 적혀 있으나, 입국할 때는 솅겐 규정(최근 180일 중 90일)이 먼저 적용됨. 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음'),
  ('NL', '90일 (솅겐 지역 전체에서 최근 180일 중 90일, 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음'),
  ('GR', '90일 (솅겐 지역 전체에서 최근 180일 중 90일, 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음'),
  ('PT', '180일 중 90일 (솅겐 지역 전체에서 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음')
) as v (country_code, detail)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = 'entry'
);

-- 입국신고서: 솅겐 공통 (프랑스·독일 등과 같은 내용·출처)
insert into public.country_info
  (country_code, kind, detail_text, value_text, source_name, source_url, is_official, checked_on)
select v.country_code, 'arrival_card', 'EES 국경 등록 (미리 내는 입국신고서 아님)',
  '출발 전에 작성할 것 없음. 입국할 때 국경에서 지문·얼굴 등록',
  '영국 정부 EES 안내 (영국 여권 기준)', 'https://www.gov.uk/guidance/eu-entryexit-system', true, date '2026-12-17'
from (values ('AT'), ('CZ'), ('HU'), ('NL'), ('GR'), ('PT')) as v (country_code)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = 'arrival_card'
);

-- 여권 유효기간: 솅겐 공통 (프랑스와 같은 내용·출처)
insert into public.country_info
  (country_code, kind, value_text, detail_text, stay_days, apply_url, source_name, source_url, is_official, checked_on)
select v.country_code, 'passport', '출국 예정일 기준 3개월 이상 남아 있어야 함',
  '주스위스 대사관은 입국이 제지된 사례가 있다며 6개월 이상 남기기를 권합니다 (2018-05 안내).',
  null, null, '외교부 해외안전여행 (솅겐협약)', 'https://0404.go.kr/bbs/contsPst/MST0000000000117/17/detail', true, date '2026-12-19'
from (values ('AT'), ('CZ'), ('HU'), ('NL'), ('GR'), ('PT')) as v (country_code)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = 'passport'
);

-- 변환 플러그·전압 (위키피디아 표 원문, 공식 출처 아님)
insert into public.country_info
  (country_code, kind, value_text, detail_text, source_name, source_url, is_official, checked_on)
select v.country_code, 'plug', v.value, '한국 플러그가 꽂히는 경우가 많지만 숙소마다 다를 수 있습니다.',
  '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false, date '2026-12-20'
from (values
  ('AT', 'C, F형 · 230V'),
  ('CZ', 'C, E형 · 230V'),
  ('HU', 'C, F형 · 230V'),
  ('GR', 'C, F형 · 230V')
) as v (country_code, value)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = 'plug'
);

-- 음식 반입: EU 공통 (프랑스·독일 등과 같은 내용·출처)
insert into public.country_info
  (country_code, kind, value_text, detail_text, source_name, source_url, is_official, checked_on)
select v.country_code, 'restriction_food', '고기·유제품 반입 금지',
  'EU 밖에서 입국할 때 적용됩니다. 과일·채소·달걀·꿀은 제한된 양만 됩니다. 분유·환자용 식품은 2kg까지. 신고하지 않으면 압수되고 벌금을 낼 수 있습니다.',
  '유럽연합 Your Europe', 'https://europa.eu/youreurope/citizens/travel/carry/meat-dairy-animal/index_en.htm', true, date '2026-12-16'
from (values ('AT'), ('CZ'), ('HU'), ('NL'), ('GR'), ('PT')) as v (country_code)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = 'restriction_food'
);

-- 의약품 반입 (나라별 공식 페이지 원문)
insert into public.country_info
  (country_code, kind, value_text, detail_text, source_name, source_url, is_official, checked_on)
select v.*, date '2026-12-20'
from (values
  ('AT', 'restriction_medicine', '해외에 사는 여행자는 여행 중 쓸 본인 약을 가져갈 수 있음',
   '수량 숫자는 안내에 없고 여행 중 본인에게 필요한 만큼입니다. 마약 성분이 든 약과 필요한 서류는 이 페이지에 없으니 입국 전에 오스트리아 세관에 확인하세요.',
   '오스트리아 재무부 세관', 'https://www.bmf.gv.at/themen/zoll/reise/einfuhrverbote-einfuhrbeschraenkungen/arzneimittel.html', true),
  ('CZ', 'restriction_medicine', '여행 기간에 맞는 개인용 양',
   '수량 숫자는 안내에 없습니다. 본인이 쓰는 약이라는 의사의 편지나 처방전을 지참하고, 국경에서 신고할 것이 있냐고 물으면 신고하고 보여 주세요.',
   '체코 외교부 (주싱가포르 공관 안내)', 'https://mzv.gov.cz/singapore/en/visit_and_stay/travelling_to_czechia/travelling_with_medication.html', true),
  ('HU', 'restriction_medicine', '90일분까지 (본인 치료용)',
   '처방받은 양만, 여행 기간에 맞게 가져갈 수 있습니다. 의사 증명서는 꼭 필수는 아니지만 권장됩니다. 마약·향정신성 성분 약은 의사의 국제 증명서나 출발국 당국의 증명서가 필요하고 특별 허가가 요구됩니다. 다른 사람 몫은 가져갈 수 없습니다.',
   '헝가리 세관청 (NAV)', 'https://nav.gov.hu/en/intormation_on_customs_matters/travel-guides---faq/english/medicines', true),
  ('NL', 'restriction_medicine', '본인이 쓰는 약임을 증명할 수 있으면 대부분 가능',
   '수량 숫자는 안내에 없습니다. 마약 효과가 있는 약(강한 진통제·수면제·ADHD 약 등 아편법 대상)은 공식 증명서가 있어야 하고, 출발국에서 공증이 필요할 수 있습니다. 원래 포장 그대로 가져가세요.',
   '네덜란드 정부 포털', 'https://www.government.nl/topics/medicines/question-and-answer/can-i-take-my-medication-abroad', true)
) as v (country_code, kind, value_text, detail_text, source_name, source_url, is_official)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = v.kind
);

commit;
