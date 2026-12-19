-- 여권 유효기간: 입국할 때 여권이 얼마나 남아 있어야 하는지 (나라별).
-- country_info 표에 kind = 'passport' 줄을 넣는다. 표 구조는 바꾸지 않는다.
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다. 지우는 명령은 없다.
--
-- 2026-12-19에 외교부·재외공관 페이지 원문을 읽고 넣은 값이다 (한국 일반여권·관광).
-- 공식 출처에서 확인하지 못한 나라(일본·중국·미국·호주·영국)는 일부러 넣지 않았다.
-- 줄이 없는 나라는 화면에 "자료 없음"으로 나온다.

begin;

insert into public.country_info
  (country_code, kind, value_text, detail_text, stay_days, apply_url, source_name, source_url, is_official, checked_on)
values
  ('TH', 'passport', '입국일 기준 6개월 이상 남아 있어야 함', '입국심사에서 6개월 이상 남은 여권을 요구하는 경우가 많습니다.', null, null, '주태국 대한민국 대사관 (2023-03 게시)', 'https://overseas.mofa.go.kr/th-ko/brd/m_3172/view.do?seq=1095033', true, '2026-12-19'),
  ('VN', 'passport', '입국일 기준 6개월 이상 남아 있어야 함', '여권이 6개월 이상 남은 경우에만 무사증 입국이 가능합니다.', null, null, '주베트남 대한민국 대사관 (2023-08 공지)', 'https://overseas.mofa.go.kr/vn-ko/brd/m_2203/view.do?seq=1345773&page=1', true, '2026-12-19'),
  ('PH', 'passport', '입국일 기준 6개월 이상 남아 있어야 함', null, null, null, '주필리핀 대한민국 대사관 (2026-02 게시)', 'https://ph.mofa.go.kr/ph-ko/brd/m_27094/view.do?seq=1331456', true, '2026-12-19'),
  ('MY', 'passport', '입국일 기준 6개월 이상 남아 있어야 함', '부족하면 항공사 수속이나 입국심사에서 거절될 수 있습니다.', null, null, '주말레이시아 대한민국 대사관 (2025-01 게시)', 'https://www.mofa.go.kr/my-ko/brd/m_1923/view.do?seq=1346611', true, '2026-12-19'),
  ('TW', 'passport', '입국일 기준 6개월 이상 남아 있어야 함', '왕복 항공권이나 다음 행선지 항공권도 갖고 있어야 합니다.', null, null, '주타이베이 대한민국 대표부 (2022-05 게시)', 'https://www.mofa.go.kr/tw-ko/brd/m_11926/view.do?seq=1331926', true, '2026-12-19'),
  ('SG', 'passport', '입국일 기준 6개월 이상 남아 있어야 함', '6개월 미만이면 항공권 발권이나 입국이 거부될 수 있습니다.', null, null, '주싱가포르 대한민국 대사관 (2026-11 업데이트)', 'https://overseas.mofa.go.kr/sg-ko/brd/m_2524/view.do?seq=1162840', true, '2026-12-19'),
  ('ID', 'passport', '입국일 기준 6개월 이상 남아 있어야 함', '대사관의 도착비자 안내(2004-02 게시)를 따랐습니다. 게시된 지 오래되어 출발 전에 다시 확인하세요.', null, null, '주인도네시아 대한민국 대사관 (2004-02 게시)', 'https://overseas.mofa.go.kr/id-ko/brd/m_2864/view.do?seq=583760', true, '2026-12-19'),
  ('TR', 'passport', '체류 허가 기간에 60일을 더한 기간 이상 남아 있어야 함', '예를 들어 체류 허가 기간이 90일이면 150일 이상입니다. 6개월 이상을 권장합니다.', null, null, '주이스탄불 대한민국 총영사관 (2024-08 게시)', 'https://overseas.mofa.go.kr/tr-istanbul-ko/brd/m_27227/view.do?seq=1347114&page=1', true, '2026-12-19'),
  ('HK', 'passport', '여행 일정을 제외하고 1개월 이상 남아 있어야 함', null, null, null, '주홍콩 대한민국 총영사관 (2024-01 게시)', 'https://www.mofa.go.kr/hk-ko/brd/m_23290/view.do?seq=70', true, '2026-12-19'),
  ('FR', 'passport', '출국 예정일 기준 3개월 이상 남아 있어야 함', '주스위스 대사관은 입국이 제지된 사례가 있다며 6개월 이상 남기기를 권합니다 (2018-05 안내).', null, null, '외교부 해외안전여행 (솅겐협약)', 'https://0404.go.kr/bbs/contsPst/MST0000000000117/17/detail', true, '2026-12-19'),
  ('DE', 'passport', '출국 예정일 기준 3개월 이상 남아 있어야 함', '주스위스 대사관은 입국이 제지된 사례가 있다며 6개월 이상 남기기를 권합니다 (2018-05 안내).', null, null, '외교부 해외안전여행 (솅겐협약)', 'https://0404.go.kr/bbs/contsPst/MST0000000000117/17/detail', true, '2026-12-19'),
  ('IT', 'passport', '출국 예정일 기준 3개월 이상 남아 있어야 함', '주스위스 대사관은 입국이 제지된 사례가 있다며 6개월 이상 남기기를 권합니다 (2018-05 안내).', null, null, '외교부 해외안전여행 (솅겐협약)', 'https://0404.go.kr/bbs/contsPst/MST0000000000117/17/detail', true, '2026-12-19'),
  ('ES', 'passport', '출국 예정일 기준 3개월 이상 남아 있어야 함', '주스위스 대사관은 입국이 제지된 사례가 있다며 6개월 이상 남기기를 권합니다 (2018-05 안내).', null, null, '외교부 해외안전여행 (솅겐협약)', 'https://0404.go.kr/bbs/contsPst/MST0000000000117/17/detail', true, '2026-12-19'),
  ('CH', 'passport', '출국 예정일 기준 3개월 이상 남아 있어야 함', '주스위스 대사관은 입국이 제지된 사례가 있다며 6개월 이상 남기기를 권합니다 (2018-05 안내).', null, null, '외교부 해외안전여행 (솅겐협약)', 'https://0404.go.kr/bbs/contsPst/MST0000000000117/17/detail', true, '2026-12-19');

commit;
