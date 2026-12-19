-- S7 보완: 베트남의 의약품·음식 반입 제한 2줄. 새 표나 칼럼은 없다.
-- Supabase SQL Editor에서 실행한다. 이미 같은 나라·종류가 있으면 건너뛰어서, 두 번 실행해도 겹치지 않는다. 지우는 명령은 없다.
-- 2026-12-19에 확인한 값.
-- 의약품: 주베트남 한국대사관 안내(2026-08-31, 베트남 시행령 163/2025/NĐ-CP 제60조)를 읽고 옮겼다. 공식.
-- 음식: 법령 원문을 읽지 못했다. 베트남 법무부 산하 신문의 2026-01-14 기사(통지 01/2026/TT-BNNMT)를 옮겼다. 공식 아님.

insert into public.country_info
  (country_code, kind, value_text, detail_text, source_name, source_url, is_official, checked_on)
select v.*, date '2026-12-19'
from (values
  ('VN', 'restriction_medicine', '처방약은 30일분까지', '처방전에 적힌 용법·용량 기준 30일분까지, 또는 한 번에 미화 200달러 이하(연 3회 이하)면 별도 허가 없이 가져갈 수 있습니다. 마약성 약은 7일분, 향정신성 약은 10일분까지입니다. 처방전 사본이나 진료기록 사본을 지니세요. 코데인 같은 복합제는 성분 함량 한도가 있으니 출국 전에 확인하세요.', '주베트남 한국대사관', 'https://overseas.mofa.go.kr/vn-ko/brd/m_27022/view.do?seq=1339325', true),
  ('VN', 'restriction_food', '동물성 식품은 가공·포장한 것만, 5kg까지', '가공해서 포장한 개인용 동물성 식품은 5kg까지 검역을 면제받을 수 있다는 기사가 있습니다. 생고기 등은 검역 대상이라 가져가지 않는 편이 안전합니다. 법령 원문은 확인하지 못했으니 출발 전에 대사관이나 세관에 확인하세요.', '베트남 법무부 산하 신문 Pháp luật Việt Nam', 'https://baophapluat.vn/quy-dinh-moi-ve-loai-dong-vat-san-pham-dong-vat-phai-kiem-dich-mien-kiem-dich.html', false)
) as v (country_code, kind, value_text, detail_text, source_name, source_url, is_official)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = v.kind
);

-- 확인: 2줄이 나오면 됩니다.
select country_code, kind, is_official, checked_on
from public.country_info
where country_code = 'VN' and kind in ('restriction_medicine', 'restriction_food');
