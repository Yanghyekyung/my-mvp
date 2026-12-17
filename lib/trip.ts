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

// 체크할 수 있는 항목 15개 (docs/slices.md "체크리스트 항목 이름").
// 바꾸면 checks 표의 item_key 제약도 함께 바꾼다.
export const ITEM_KEYS: readonly string[] = [
  "risk",
  "weather",
  "entry",
  "arrival_card",
  "plug",
  "restriction_medicine",
  "restriction_food",
  ...PACKING_ITEMS.map((item) => item.key),
];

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

// 문제가 없으면 null, 있으면 화면에 보여 줄 문구.
// savedDepartOn은 고칠 때 이미 저장돼 있는 출발일이다. 그대로 두면 지난 날짜도
// 받아, 여행 중에 귀국일을 늘릴 수 있다.
export function checkDates(
  departOn: string,
  returnOn: string,
  today: string,
  savedDepartOn?: string,
) {
  if (!isDate(departOn) || !isDate(returnOn))
    return "출발일과 귀국일을 입력해 주세요.";
  if (departOn < today && departOn !== savedDepartOn)
    return "출발일은 오늘 이후로 골라 주세요.";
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

const DAY_MS = 86_400_000;

// 여행과 같은 날짜 구간 중 이미 지나간 가장 최근 count개 해의 구간.
// 과거 기록은 며칠 늦게 올라오므로 최근 7일은 쓰지 않는다.
export function pastWindows(
  departOn: string,
  returnOn: string,
  today: string,
  count = 5,
) {
  const days = Math.min(stayDays(departOn, returnOn), 366);
  const [, month, day] = departOn.split("-").map(Number);
  const cutoff = Date.parse(today) - 7 * DAY_MS;
  const toDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

  const windows: { start: string; end: string }[] = [];
  for (let year = Number(today.slice(0, 4)); windows.length < count; year--) {
    const start = Date.UTC(year, month - 1, day);
    const end = start + (days - 1) * DAY_MS;
    if (end <= cutoff)
      windows.push({ start: toDate(start), end: toDate(end) });
  }
  return windows;
}

// 예보는 오늘을 포함해 16일치까지 있다 (Open-Meteo).
export const FORECAST_DAYS = 16;

// 여행 날짜 중 예보 범위에 드는 구간. 겹치지 않으면 null.
export function forecastRange(departOn: string, returnOn: string, today: string) {
  const last = new Date(Date.parse(today) + (FORECAST_DAYS - 1) * DAY_MS)
    .toISOString()
    .slice(0, 10);
  const from = departOn > today ? departOn : today;
  const to = returnOn < last ? returnOn : last;
  return from <= to ? { from, to } : null;
}
