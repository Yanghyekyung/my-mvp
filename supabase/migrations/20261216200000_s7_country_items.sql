-- S7: 나라별 준비물 (변환 플러그, 의약품·음식 반입 제한). 새 표나 칼럼은 없다.
-- S6의 country_info에 55줄을 넣는다. Supabase SQL Editor에서 실행한다.
-- 이미 같은 나라·종류가 있으면 건너뛰어서, 두 번 실행해도 겹치지 않는다. 지우는 명령은 없다.
-- 2026-12-16에 확인한 값. 플러그는 공식 출처가 아니라서 is_official = false.
-- 베트남의 의약품·음식 반입 제한은 최신 공식 안내를 확인하지 못해 넣지 않았다.

insert into public.country_info
  (country_code, kind, value_text, detail_text, source_name, source_url, is_official, checked_on)
select v.*, date '2026-12-16'
from (values
  ('JP', 'plug', 'A, B형 · 100V', '변환 플러그가 필요합니다. 전압이 100V로 한국(220V)과 다르니 기기 라벨에 100–240V처럼 적혀 있는지 확인하세요.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('CN', 'plug', 'A, I형 · 220V', '변환 플러그가 필요합니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('TW', 'plug', 'A, B형 · 110V', '변환 플러그가 필요합니다. 전압이 110V로 한국(220V)과 다르니 기기 라벨에 100–240V처럼 적혀 있는지 확인하세요.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('HK', 'plug', 'G, D, M형 · 220V', '변환 플러그가 필요합니다. G형이 가장 흔합니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('VN', 'plug', 'A, B, C, F형 · 220V', '필요 없을 수 있습니다. 현지 콘센트를 확인하세요.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('TH', 'plug', 'A, B, C, O형 · 230V', '필요 없을 수 있습니다. 현지 콘센트를 확인하세요.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('PH', 'plug', 'A, B, C형 · 230V', '필요 없을 수 있습니다. 현지 콘센트를 확인하세요.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('SG', 'plug', 'C, G, M형 · 230V', 'G형이 가장 흔해 변환 플러그가 필요할 가능성이 높습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('MY', 'plug', 'C, G, M형 · 230V', 'G형이 가장 흔해 변환 플러그가 필요할 가능성이 높습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('ID', 'plug', 'C, F형 · 230V', '한국 플러그가 꽂히는 경우가 많지만 숙소마다 다를 수 있습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('US', 'plug', 'A, B형 · 120V', '변환 플러그가 필요합니다. 전압이 120V로 한국(220V)과 다르니 기기 라벨에 100–240V처럼 적혀 있는지 확인하세요.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('GB', 'plug', 'G, D, M형 · 230V', '변환 플러그가 필요합니다. G형이 가장 흔합니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('FR', 'plug', 'C, E형 · 230V', '한국 플러그가 꽂히는 경우가 많지만 숙소마다 다를 수 있습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('DE', 'plug', 'C, F형 · 230V', '한국 플러그가 꽂히는 경우가 많지만 숙소마다 다를 수 있습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('IT', 'plug', 'C, F, L형 · 230V', '한국 플러그가 꽂히는 경우가 많지만 숙소마다 다를 수 있습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('ES', 'plug', 'C, F형 · 230V', '한국 플러그가 꽂히는 경우가 많지만 숙소마다 다를 수 있습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('CH', 'plug', 'C, J형 · 230V', 'J형은 스위스 전용입니다. 현지 콘센트를 확인하세요.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('TR', 'plug', 'C, F형 · 230V', '한국 플러그가 꽂히는 경우가 많지만 숙소마다 다를 수 있습니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('AU', 'plug', 'I형 · 230V', '변환 플러그가 필요합니다.', '위키피디아 Mains electricity by country', 'https://en.wikipedia.org/wiki/Mains_electricity_by_country', false),
  ('JP', 'restriction_medicine', '처방약은 1개월분까지', '일반의약품은 2개월분까지. 넘으면 출발 전에 수입확인(Import Confirmation)을 받아야 합니다. 마약·각성제 원료가 든 약은 반입이 금지됩니다.', '일본 후생노동성', 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iyakuhin/kojinyunyu/topics/tp010401-1_00001.html', true),
  ('CN', 'restriction_medicine', '마약 원료 성분이 든 감기약 반입 금지', '에페드린·슈도에페드린·메틸에페드린이 든 감기약(코푸정, 판콜S 등)은 소량이라도 형사입건될 수 있습니다. 성분을 꼭 확인하세요.', '주중국 대한민국 대사관', 'https://overseas.mofa.go.kr/cn-ko/brd/m_1237/view.do?seq=1347821', true),
  ('TW', 'restriction_medicine', '처방전 없는 처방약은 2개월분까지', '처방전이 있으면 6개월분까지. 일반의약품은 종류당 12개, 합계 36개까지. 주사제는 처방전이 필요합니다.', '대만 타이베이 세관', 'https://web.customs.gov.tw/taipei/singlehtml/3392?cntId=cus2_3392_3392_1347', true),
  ('HK', 'restriction_medicine', '본인이 쓸 적당한 양', '본인이 쓰는 적당한 양은 허가가 면제될 수 있습니다. 위험약물(Dangerous Drugs) 성분이 든 약은 미리 서면 승인을 받아야 합니다.', '홍콩 위생서', 'https://www.drugoffice.gov.hk/eps/do/en/consumer/news_informations/faq.html', true),
  ('TH', 'restriction_medicine', '30일분까지', '향정신성 의약품은 처방전이 필요하고, 31~90일분은 미리 허가를 받아야 합니다. 마약류는 사전 허가 없이는 안 됩니다.', '태국 식품의약청', 'https://en.fda.moph.go.th/guideline-of-importation-for-personal-use/category/bringing-of-health-products-01/', true),
  ('PH', 'restriction_medicine', '처방약은 처방전에 적힌 만큼', '처방전에 의사 면허번호(외국 의사는 그에 해당하는 번호)가 있어야 합니다.', '필리핀 관세청 여행자 안내서', 'https://customs.gov.ph/wp-content/uploads/2026/01/ESSENTIAL-GUIDE-FOR-TRAVELERS.pdf', true),
  ('SG', 'restriction_medicine', '3개월분까지', '처방전이나 의사 소견서 사본을 지참하고 원래 포장 그대로 가져가세요. 통제 성분이 든 약은 도착 2주 전까지 승인을 신청해야 합니다.', '싱가포르 보건과학청', 'https://www.hsa.gov.sg/travelling-with-medication-and-medical-devices/personal-medications/', true),
  ('MY', 'restriction_medicine', '1개월분까지', '처방약은 영문 처방전이나 의사 서한을 지참하고 원래 포장 그대로 가져가세요. 마약류는 엄격히 금지됩니다.', '주말레이시아 대한민국 대사관', 'https://overseas.mofa.go.kr/my-ko/brd/m_27010/view.do?seq=1&page=1', true),
  ('ID', 'restriction_medicine', '처방전이 없으면 알약 30알까지', '제품마다 알약 30개, 물약·연고·흡입제 3개까지. 처방전이 있으면 90일분까지(향정신성은 60일분). 마약류는 안 됩니다.', '인도네시아 식품의약청', 'https://www.pom.go.id/storage/katabpom-dokumen/LXqn7aHCBH2EjRm5s5I3vofa67UQfnG8BENemKwd.pdf', true),
  ('US', 'restriction_medicine', '90일분까지', '영문 처방전이나 의사 소견서를 지참하고 원래 용기에 담으세요. 통제 약물은 마약단속국(DEA) 규정이 따로 적용됩니다.', '미국 식품의약국', 'https://www.fda.gov/industry/import-basics/personal-importation', true),
  ('GB', 'restriction_medicine', '3개월분까지', '넘는 양은 압수됩니다. 이름·여행일·약 목록과 용량·의사 서명이 적힌 서류가 필요합니다. 통제 약물은 기내에 들고 타세요.', '영국 정부 GOV.UK', 'https://www.gov.uk/travelling-controlled-drugs', true),
  ('FR', 'restriction_medicine', '치료 기간에 맞는 양(처방전 없으면 3개월분)', '3개월분이 넘으면 처방전을 보여야 합니다. 마약·향정신성 의약품은 원본 처방전이 필수입니다.', '프랑스 관세청', 'https://www.douane.gouv.fr/demarche/vous-voyagez-avec-des-medicaments', true),
  ('DE', 'restriction_medicine', '3개월분까지', '위조 의약품과 일부 도핑 물질은 금지됩니다. 마약류는 의사 증명서가 필요합니다.', '독일 세관', 'https://www.zoll.de/EN/Private-individuals/Travel/Entering-Germany/Restrictions/Medicinal-products-and-narcotics/medicinal-products-and-narcotics_node.html', true),
  ('IT', 'restriction_medicine', '체류 기간에 맞는 양', '처방이 필요한 약은 영문 이상의 처방전(복용량 기재)을 지참하고, 요청하면 보여 주세요.', '이탈리아 세관·독점청', 'https://www.adm.gov.it/portale/documents/20182/909438/Carta+doganale+del+viaggiatore_luglio+2025.pdf', true),
  ('ES', 'restriction_medicine', '3개월분까지', '처방전이나 의사 소견서를 요청받을 수 있습니다. 마약·향정신성 의약품은 의약품청 허가를 신청해야 합니다.', '스페인 의약품청', 'https://www.aemps.gob.es/industria-farmaceutica/comercio-exterior/medicamentos-destinados-al-tratamiento-de-los-viajeros/', true),
  ('CH', 'restriction_medicine', '1개월분까지', '국경에서 따로 허가받지 않아도 됩니다. 다른 사람 몫은 가져갈 수 없습니다.', '스위스 연방 관세청', 'https://www.bazg.admin.ch/de/medikamente-import-schweiz-mengen-abgaben', true),
  ('TR', 'restriction_medicine', '체류 기간에 맞는 적당한 양', '진단서나 처방전 같은 서류를 세관에 보여야 합니다.', '튀르키예 외교부', 'https://www.mfa.gov.tr/turkiye_ye-ait-gumruk-bilgileri.en.mfa', true),
  ('AU', 'restriction_medicine', '3개월분까지', '처방전이나 의사 소견서를 지참하고 원래 포장 그대로 가져가세요. 일부 약은 금지되거나 허가가 필요합니다.', '호주 의약품청', 'https://www.tga.gov.au/resources/consumer-information-and-resources/travelling-medicines-and-medical-devices/entering-australia', true),
  ('JP', 'restriction_food', '고기·과일·채소는 검역증명서 없이 반입 불가', '햄·소시지·육포·달걀도 포함됩니다. 가열하거나 진공포장한 고기 제품, 개인용·선물용도 안 됩니다. 위반 시 징역 3년 이하 또는 벌금 300만 엔 이하.', '일본 동물검역소', 'https://www.maff.go.jp/aqs/english/product/import.html', true),
  ('CN', 'restriction_food', '고기·유제품·달걀·생과일·채소 반입 금지', '생것·익힌 것 모두의 고기와 그 제품, 우유·치즈 등, 달걀과 그 제품, 신선한 과일·채소. 검역 허가와 증명서가 있으면 예외입니다.', '중국 농업농촌부·해관총서 공고 470호', 'https://www.moa.gov.cn/nybgb/2022/202202/202203/t20220324_6393815.htm', true),
  ('TW', 'restriction_food', '생과일·돼지열병 발생국 돼지고기 반입 금지', '신선한 과일, 아프리카돼지열병 발생국의 돼지고기와 가공품은 가져갈 수 없고 벌금이 무겁습니다. 농축수산물·식품은 합계 6kg까지.', '대만 동식물방역검역서', 'https://www.aphia.gov.tw/ws.php?id=4502', true),
  ('HK', 'restriction_food', '생고기·덜 익힌 고기·달걀은 증명서 없이 반입 불가', '덜 익힌 것과 진공포장도 포함됩니다. 완전히 익힌 달걀은 제외. 위반 시 벌금 HK$50,000 이하와 징역 6개월.', '홍콩 식품안전센터', 'https://www.cfs.gov.hk/english/press/20261010_12662.html', true),
  ('TH', 'restriction_food', '식품은 합계 10kg까지(식품 당국 기준)', '가공식품 종류별로 5kg, 유제품 2.5kg까지. 고기는 동물검역 허가가 따로 필요할 수 있으니 확인하세요.', '태국 식품의약청', 'https://en.fda.moph.go.th/guideline-of-importation-for-personal-use/category/bringing-of-health-products-01/', true),
  ('PH', 'restriction_food', '가공식품은 10kg까지', '동식물 제품은 규제 품목이라 종류에 따라 허가가 필요합니다(특히 고기). 허용량을 넘으면 압수될 수 있습니다.', '필리핀 관세청 여행자 안내서', 'https://customs.gov.ph/wp-content/uploads/2026/01/ESSENTIAL-GUIDE-FOR-TRAVELERS.pdf', true),
  ('SG', 'restriction_food', '한국산 고기는 반입 허용 목록에 없음', '고기가 든 식품은 허용된 나라에서 만든 것만 됩니다. 한국산 달걀(껍데기째)은 30개까지, 가공식품은 합계 5kg까지.', '싱가포르 식품청', 'https://www.sfa.gov.sg/bringing-food-for-private-consumption-from-overseas/list-of-food---food-products-allowed', true),
  ('MY', 'restriction_food', '고기·알·식물 제품은 허가가 있어야 함', '육류, 껍데기 안의 알, 식물과 식물 제품, 쌀, 동물성 기름은 허가받은 경우에만 가져갈 수 있습니다.', '주말레이시아 대한민국 대사관', 'https://overseas.mofa.go.kr/my-ko/brd/m_27010/view.do?seq=1&page=1', true),
  ('ID', 'restriction_food', '검역증명서 없는 동물·식물 제품 반입 금지', '고기 가공품과 과일 등이 해당됩니다.', '인도네시아 검역청', 'https://karantinaindonesia.go.id/', true),
  ('US', 'restriction_food', '고기 성분이 든 식품은 거의 반입 불가', '육수 분말·수프 믹스도 포함됩니다. 생과일·채소는 제한됩니다. 식품은 모두 신고하세요. 안 하면 벌금이 있습니다.', '미국 세관국경보호청', 'https://www.cbp.gov/travel/us-citizens/know-before-you-go/prohibited-and-restricted-items', true),
  ('GB', 'restriction_food', '고기·유제품 반입 불가', 'EU 밖에서 입국할 때 적용됩니다. 과일·채소 대부분은 식물검역증명서가 필요합니다(바나나·감귤·키위·망고 등 일부 제외).', '영국 정부 GOV.UK', 'https://www.gov.uk/bringing-food-into-great-britain/meat-dairy-fish-animal-products', true),
  ('FR', 'restriction_food', '고기·유제품 반입 금지', 'EU 밖에서 입국할 때 적용됩니다. 과일·채소·달걀·꿀은 제한된 양만 됩니다. 분유·환자용 식품은 2kg까지. 신고하지 않으면 압수되고 벌금을 낼 수 있습니다.', '유럽연합 Your Europe', 'https://europa.eu/youreurope/citizens/travel/carry/meat-dairy-animal/index_en.htm', true),
  ('DE', 'restriction_food', '고기·유제품 반입 금지', 'EU 밖에서 입국할 때 적용됩니다. 과일·채소·달걀·꿀은 제한된 양만 됩니다. 분유·환자용 식품은 2kg까지. 신고하지 않으면 압수되고 벌금을 낼 수 있습니다.', '유럽연합 Your Europe', 'https://europa.eu/youreurope/citizens/travel/carry/meat-dairy-animal/index_en.htm', true),
  ('IT', 'restriction_food', '고기·유제품 반입 금지', 'EU 밖에서 입국할 때 적용됩니다. 과일·채소·달걀·꿀은 제한된 양만 됩니다. 분유·환자용 식품은 2kg까지. 신고하지 않으면 압수되고 벌금을 낼 수 있습니다.', '유럽연합 Your Europe', 'https://europa.eu/youreurope/citizens/travel/carry/meat-dairy-animal/index_en.htm', true),
  ('ES', 'restriction_food', '고기·유제품 반입 금지', 'EU 밖에서 입국할 때 적용됩니다. 과일·채소·달걀·꿀은 제한된 양만 됩니다. 분유·환자용 식품은 2kg까지. 신고하지 않으면 압수되고 벌금을 낼 수 있습니다.', '유럽연합 Your Europe', 'https://europa.eu/youreurope/citizens/travel/carry/meat-dairy-animal/index_en.htm', true),
  ('CH', 'restriction_food', '고기·유제품 반입 금지', 'EU 밖에서 입국할 때 적용됩니다. 꿀·달걀 등은 1인당 2kg까지.', '스위스 연방 식품안전수의청', 'https://www.blv.admin.ch/blv/en/home/lebensmittel-und-ernaehrung/lebensmittel-reiseverkehr.html', true),
  ('TR', 'restriction_food', '고기·유제품 반입 불가', '개인용도 안 됩니다. 금지 품목이나 허용량을 넘기면 벌금이나 징역을 받을 수 있습니다.', '튀르키예 외교부', 'https://www.mfa.gov.tr/turkiye_ye-ait-gumruk-bilgileri.en.mfa', true),
  ('AU', 'restriction_food', '고기·동물 제품·생과일·채소·씨앗 반입 불가', '식품은 모두 입국 신고서에 신고하세요. 신고하지 않으면 최대 AU$6,600 벌금.', '호주 농림수산부', 'https://www.agriculture.gov.au/about/news/travelling-overseas', true)
) as v (country_code, kind, value_text, detail_text, source_name, source_url, is_official)
where not exists (
  select 1 from public.country_info c
  where c.country_code = v.country_code and c.kind = v.kind
);
