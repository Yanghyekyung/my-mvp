import { bold } from "@/app/_ui/tokens";
import { badgesFor, InfoRow, SourceLine } from "./ui";

// 인천공항 면세품 인도장 위치. 인천국제공항 공식 사이트(면세점 쇼핑)에서 2026-12-19에 읽었다.
// 공항 시설은 바뀔 수 있어, 확인한 지 30일이 지나면 "확인한 지 오래됨"을 붙인다.
const CHECKED_ON = "2026-12-19";
const SOURCE_URL = "https://www.airport.kr/ap_ko/1003/subview.do";

const PLACES = [
  {
    terminal: "제1여객터미널",
    place: "4층 면세지역 43번 게이트 부근",
    note: "00:00 ~ 24:00 · 032-743-2718",
  },
  {
    terminal: "제2여객터미널 (동)",
    place: "3층 267-273번 게이트 부근, 한국전통문화센터 앞",
    note: "24시간",
  },
  {
    terminal: "제2여객터미널 (서)",
    place: "3층 227-230번 게이트 부근, 한국전통문화센터 앞",
    note: "00:00 ~ 24:00 · 032-743-6515",
  },
] as const;

// 면세점에서 산 물건을 받는 인도장 위치 항목 (docs/slices.md S16). 인천공항 출발만 안내한다.
export default function DutyFree() {
  return (
    <InfoRow
      itemKey="duty_free"
      name="면세점 인도장 위치"
      headline="인천공항 터미널 1·2 기준"
      badges={badgesFor([
        { checkedAt: CHECKED_ON, maxAgeDays: 30, unclear: false },
      ])}
    >
      {PLACES.map((p) => (
        <div key={p.terminal} className="flex flex-col" style={{ gap: 4 }}>
          <p className="text-base" style={bold}>
            {p.terminal}
          </p>
          <p className="text-base">{p.place}</p>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            {p.note}
          </p>
        </div>
      ))}
      <SourceLine
        name="인천국제공항 (면세점 쇼핑)"
        checkedAt={CHECKED_ON}
        sourceUrl={SOURCE_URL}
      />
    </InfoRow>
  );
}
