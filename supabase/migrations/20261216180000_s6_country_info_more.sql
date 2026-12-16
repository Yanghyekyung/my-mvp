-- S6: 입국 사전 절차를 나머지 16개 나라에 넣는다.
-- 20261216150000_s6_country_info.sql을 실행한 뒤에 한 번만 실행한다. 지우는 명령은 없다.

begin;

-- 2026-12-16에 공식 페이지 원문을 읽고 넣은 값 (한국 일반여권·관광).
insert into public.country_info
  (country_code, kind, value_text, detail_text, stay_days, apply_url, source_name, source_url, is_official, checked_on)
values
  ('TW', 'entry', '무비자', '90일', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('HK', 'entry', '무비자', '90일', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('VN', 'entry', '무비자', '45일. 2028-03-14까지 (베트남의 일방적 비자 면제)', 45, null, '베트남 정부 뉴스 (VGP)', 'https://en.baochinhphu.vn/viet-nam-waives-visas-for-citizens-from-12-countries-until-march-2028-111250308085955058.htm', true, '2026-12-16'),
  ('PH', 'entry', '무비자', '30일', 30, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('SG', 'entry', '무비자', '관광 등 90일 미만 단기방문 (2026-11-19 갱신 공지). 여권 유효기간 6개월 이상 필요', 89, null, '주싱가포르 대한민국 대사관', 'https://overseas.mofa.go.kr/sg-ko/brd/m_2524/view.do?seq=1162840', true, '2026-12-16'),
  ('MY', 'entry', '무비자', '90일', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('ID', 'entry', '비자 필요', '무비자가 아님. 도착비자 또는 미리 받는 전자도착비자(e-VOA)로 30일. 비용·연장은 출처에서 확인', 30, 'https://evisa.imigrasi.go.id/front/info/evoa', '인도네시아 이민총국 eVisa', 'https://evisa.imigrasi.go.id/front/info/evoa', true, '2026-12-16'),
  ('US', 'entry', '사전 신청', '전자여행허가(ESTA)를 미리 받아야 함. 승인되면 90일', 90, 'https://esta.cbp.dhs.gov/', '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('GB', 'entry', '사전 신청', '전자여행허가(ETA)를 미리 받아야 함. 최장 6개월', null, 'https://www.gov.uk/eta', '영국 정부 (GOV.UK)', 'https://www.gov.uk/eta', true, '2026-12-16'),
  ('FR', 'entry', '무비자', '180일 중 90일 (최근 180일 안의 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('DE', 'entry', '무비자', '180일 중 90일 (최근 180일 안의 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('IT', 'entry', '무비자', '180일 중 90일 (최근 180일 안의 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('ES', 'entry', '무비자', '180일 중 90일 (최근 180일 안의 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('CH', 'entry', '무비자', '180일 중 90일 (최근 180일 안의 이전 방문도 합산). 입국 때 EES 생체정보 등록. ETIAS(사전 여행승인)는 EU 공식 사이트(travel-europe.europa.eu/etias) 기준 아직 시행 전이며, 외교부 안내에는 시행으로 적혀 있음', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('TR', 'entry', '무비자', '180일 중 90일 (최근 180일 안의 이전 방문도 합산)', 90, null, '외교부 해외안전여행 (2026년 11월 기준)', 'https://www.0404.go.kr/bbs/contsPst/MST0000000000113/13/detail', true, '2026-12-16'),
  ('AU', 'entry', '사전 신청', '전자여행허가(ETA)를 호주 ETA 앱으로 미리 받아야 함. 한 번에 최대 3개월', 90, 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601', '호주 내무부', 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601', true, '2026-12-16');

commit;
