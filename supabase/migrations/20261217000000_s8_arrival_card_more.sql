-- S8 보충: 프랑스·독일·이탈리아·스페인·스위스·튀르키예 (확인일 2026-12-17). 다시 실행해도 중복되지 않는다.
-- 유럽 5개국: 영국 정부 EES 안내(영국 여권 기준, EES는 비EU 단기 방문자에게 같은 제도)가 근거다.
-- 튀르키예: 정부 안내에는 미리 작성하는 신고서가 없는데, 일부 민간 사이트는 있다고 한다.
--          두 내용을 모두 넣어 "기준이 불명확함"이 붙게 한다 (decisions.md D11).
insert into public.country_info
  (country_code, kind, detail_text, value_text, source_name, source_url, is_official, checked_on)
select v.country_code, 'arrival_card', v.name, v.timing, v.source_name, v.source_url, v.is_official, date '2026-12-17'
from (values
  ('FR', 'EES 국경 등록 (미리 내는 입국신고서 아님)',
   '출발 전에 작성할 것 없음. 입국할 때 국경에서 지문·얼굴 등록',
   '영국 정부 EES 안내 (영국 여권 기준)', 'https://www.gov.uk/guidance/eu-entryexit-system', true),
  ('DE', 'EES 국경 등록 (미리 내는 입국신고서 아님)',
   '출발 전에 작성할 것 없음. 입국할 때 국경에서 지문·얼굴 등록',
   '영국 정부 EES 안내 (영국 여권 기준)', 'https://www.gov.uk/guidance/eu-entryexit-system', true),
  ('IT', 'EES 국경 등록 (미리 내는 입국신고서 아님)',
   '출발 전에 작성할 것 없음. 입국할 때 국경에서 지문·얼굴 등록',
   '영국 정부 EES 안내 (영국 여권 기준)', 'https://www.gov.uk/guidance/eu-entryexit-system', true),
  ('ES', 'EES 국경 등록 (미리 내는 입국신고서 아님)',
   '출발 전에 작성할 것 없음. 입국할 때 국경에서 지문·얼굴 등록',
   '영국 정부 EES 안내 (영국 여권 기준)', 'https://www.gov.uk/guidance/eu-entryexit-system', true),
  ('CH', 'EES 국경 등록 (미리 내는 입국신고서 아님)',
   '출발 전에 작성할 것 없음. 입국할 때 국경에서 지문·얼굴 등록',
   '영국 정부 EES 안내 (영국 여권 기준)', 'https://www.gov.uk/guidance/eu-entryexit-system', true),
  ('TR', '입국 심사 (여권 확인)',
   '정부 안내에 미리 작성하는 신고서가 없음. 입국할 때 여권 제시',
   '튀르키예 이민청 입국 안내', 'https://www.goc.gov.tr/turkiyeye-giris', true),
  ('TR', 'TRDAC (민간 사이트의 안내)',
   '도착 전에 내야 한다는 글이 있으나 정부 안내에서 확인되지 않음. 돈이나 여권 정보를 넣기 전에 주의',
   'Trip.com 안내 글', 'https://www.trip.com/guide/arrival/turkey-arrival-card.html', false)
) as v(country_code, name, timing, source_name, source_url, is_official)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = 'arrival_card' and c.source_url = v.source_url
);
