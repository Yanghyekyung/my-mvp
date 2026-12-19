import Link from "next/link";
import { card, sub } from "../_mock/tokens";

// 시안용 예시 목록 (일본·베트남·프랑스, 15개 중 n개)
export const TRIPS = [
  { place: "일본 · 도쿄", departOn: "2026-12-23", done: 12 },
  { place: "베트남 · 다낭", departOn: "2027-01-10", done: 3 },
  { place: "프랑스 · 파리", departOn: "2027-03-01", done: 0 },
];
const TOTAL = 15;

// 진행 막대: 채움 --ink, 바탕 #E8E8E8, 높이 8px, 모서리 4px
function Bar({ done }: { done: number }) {
  return (
    <div style={{ background: "var(--track)", height: 8, borderRadius: 4, overflow: "hidden" }}>
      <div
        style={{
          background: "var(--ink)",
          height: "100%",
          width: `${(done / TOTAL) * 100}%`,
          borderRadius: 4,
        }}
      />
    </div>
  );
}

// 표 한 줄(목록 행): 왼쪽 이름·출발일, 오른쪽 "15개 중 n개 확인", 아래 진행 막대
export function TripRow({ place, departOn, done }: { place: string; departOn: string; done: number }) {
  return (
    <Link href="/trips" className="flex flex-col" style={{ ...card, gap: "var(--gap)" }}>
      <span className="flex items-center justify-between" style={{ gap: "var(--gap)" }}>
        <span className="flex flex-col" style={{ gap: 8 }}>
          <span className="text-base" style={{ fontWeight: 600 }}>
            {place}
          </span>
          <span className="text-sm" style={sub}>
            출발일 {departOn}
          </span>
        </span>
        <span className="text-base">
          {TOTAL}개 중 {done}개 확인
        </span>
      </span>
      <Bar done={done} />
    </Link>
  );
}

export function Account() {
  return (
    <p className="text-sm" style={sub}>
      example@gmail.com 로 로그인했습니다.
    </p>
  );
}

export function TextButton({ children }: { children: React.ReactNode }) {
  return (
    <button type="button" className="underline" style={{ fontSize: 16, fontWeight: 600 }}>
      {children}
    </button>
  );
}
