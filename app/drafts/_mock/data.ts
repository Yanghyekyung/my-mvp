// 시안용 예시 값이다 (일본·도쿄). 문구는 supabase/migrations의 일본 자료를 따랐고,
// 위험지역·날씨 값은 모양을 보기 위한 예시이며 실제 조회값이 아니다.
export const TRIP = {
  country: "일본",
  city: "도쿄",
  departOn: "2026-12-23",
  returnOn: "2026-12-27",
  stay: 5,
};

export type Info = {
  key: string;
  name: string;
  headline: string;
  body: string;
  badge?: "확인됨" | "기준이 불명확함";
  source: string;
  checkedOn: string;
  link?: { label: string; href: string };
};

export const CHECK_FIRST: Info[] = [
  {
    key: "risk",
    name: "위험지역",
    headline: "도쿄에 해당하는 경보가 없습니다",
    body: "다른 지역의 경보 1건(후쿠시마현 일부)은 접어 두었습니다.",
    badge: "확인됨",
    source: "외교부 해외안전여행",
    checkedOn: "2026-12-19",
  },
  {
    key: "weather",
    name: "날씨",
    headline: "최고 12° · 최저 4°",
    body: "12월 23일~27일의 지난 5년 평균입니다. 예보가 아니라 평균이라 실제와 다를 수 있습니다.",
    source: "Open-Meteo",
    checkedOn: "2026-12-19",
  },
  {
    key: "entry",
    name: "입국 사전 절차",
    headline: "무비자 90일",
    body: "단기체재 90일 이내. 사업을 운영하거나 보수를 받는 활동은 제외. 이번 여행은 체류 5일이라 기간 안입니다.",
    badge: "확인됨",
    source: "주대한민국 일본국대사관",
    checkedOn: "2026-12-16",
  },
  {
    key: "arrival_card",
    name: "입국신고서",
    headline: "Visit Japan Web (입국심사·세관신고)",
    body: "일본 도착 전에 미리 등록 (마감 시한 안내 없음)",
    badge: "확인됨",
    source: "일본 디지털청",
    checkedOn: "2026-12-16",
    link: { label: "공식 사이트에서 작성", href: "https://www.vjw.digital.go.jp/" },
  },
];

export const COUNTRY_ITEMS: Info[] = [
  {
    key: "plug",
    name: "변환 플러그",
    headline: "A, B형 · 100V",
    body: "변환 플러그가 필요합니다. 전압이 100V로 한국(220V)과 다르니 기기 라벨에 100–240V처럼 적혀 있는지 확인하세요.",
    badge: "기준이 불명확함",
    source: "위키피디아 Mains electricity by country",
    checkedOn: "2026-12-16",
  },
  {
    key: "restriction_medicine",
    name: "의약품 반입",
    headline: "처방약은 1개월분까지",
    body: "일반의약품은 2개월분까지. 넘으면 출발 전에 수입확인(Import Confirmation)을 받아야 합니다. 마약·각성제 원료가 든 약은 반입이 금지됩니다.",
    badge: "확인됨",
    source: "일본 후생노동성",
    checkedOn: "2026-12-16",
  },
  {
    key: "restriction_food",
    name: "음식 반입",
    headline: "고기·과일·채소는 검역증명서 없이 반입 불가",
    body: "햄·소시지·육포·달걀도 포함됩니다. 가열하거나 진공포장한 고기 제품, 개인용·선물용도 안 됩니다. 위반 시 징역 3년 이하 또는 벌금 300만 엔 이하.",
    badge: "확인됨",
    source: "일본 동물검역소",
    checkedOn: "2026-12-16",
  },
];

export const PACKING = [
  { key: "passport", label: "여권" },
  { key: "flight_ticket", label: "항공권(e-티켓)" },
  { key: "hotel_booking", label: "숙소 예약 확인서" },
  { key: "insurance", label: "여행자 보험 증서" },
  { key: "card", label: "해외 결제되는 카드" },
  { key: "cash", label: "현금" },
  { key: "charger", label: "휴대폰 충전기·보조배터리" },
  { key: "roaming", label: "데이터 로밍 또는 eSIM" },
];

export const ALL_COUNT = CHECK_FIRST.length + COUNTRY_ITEMS.length + PACKING.length;

// 처음 보이는 모습: 15개 중 5개 확인
export const INITIAL_CHECKED = [
  "risk",
  "entry",
  "passport",
  "flight_ticket",
  "hotel_booking",
];
