// 어느 나라를 가도 같은 고정 준비물 8개 (docs/03_domain-story.md)
export const PACKING_ITEMS = [
  { key: "passport", label: "여권" },
  { key: "flight_ticket", label: "항공권(e-티켓)" },
  { key: "hotel_booking", label: "숙소 예약 확인서" },
  { key: "insurance", label: "여행자 보험 증서" },
  { key: "card", label: "해외 결제되는 카드" },
  { key: "cash", label: "현금" },
  { key: "charger", label: "휴대폰 충전기·보조배터리" },
  { key: "roaming", label: "데이터 로밍 또는 eSIM" },
] as const;

// "오늘"은 한국 날짜다. 결과는 YYYY-MM-DD.
export function todayInKorea(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(
    now,
  );
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // 2월 30일처럼 없는 날짜는 다른 날로 바뀌므로 걸러진다.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// 문제가 없으면 null, 있으면 화면에 보여 줄 문구
export function checkDates(departOn: string, returnOn: string, today: string) {
  if (!isDate(departOn) || !isDate(returnOn))
    return "출발일과 귀국일을 입력해 주세요.";
  if (departOn < today) return "출발일은 오늘 이후로 골라 주세요.";
  if (returnOn < departOn) return "귀국일은 출발일과 같거나 그 뒤여야 합니다.";
  return null;
}

// 출발일과 귀국일을 모두 센다.
export function stayDays(departOn: string, returnOn: string) {
  return (Date.parse(returnOn) - Date.parse(departOn)) / 86_400_000 + 1;
}

// 확인 기준일이 maxDays일을 넘었는지 한국 날짜로 센다. 딱 maxDays일이면 아직 아니다.
export function isStale(checkedAt: string, maxDays: number, now = new Date()) {
  const checked = todayInKorea(new Date(checkedAt));
  return stayDays(checked, todayInKorea(now)) - 1 > maxDays;
}
