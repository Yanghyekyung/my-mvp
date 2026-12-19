import Link from "next/link";
import { card, sub } from "@/app/_ui/tokens";
import { ITEM_KEYS } from "@/lib/trip";

// 표 한 줄: 왼쪽 이름·출발일, 오른쪽 "15개 중 n개 확인", 아래 진행 막대.
// 진행 막대: 채움 --ink, 바탕 --track, 높이 8px, 모서리 4px (design.md)
export default function TripRow({
  id,
  place,
  departOn,
  done,
}: {
  id: string;
  place: string;
  departOn: string;
  done: number;
}) {
  const total = ITEM_KEYS.length;
  return (
    <Link
      href={`/trips/${id}`}
      className="flex flex-col"
      style={{ ...card, gap: "var(--gap)" }}
    >
      <span
        className="flex items-center justify-between"
        style={{ gap: "var(--gap)" }}
      >
        <span className="flex flex-col" style={{ gap: 8 }}>
          <span className="text-base" style={{ fontWeight: 600 }}>
            {place}
          </span>
          <span className="text-sm" style={sub}>
            출발일 {departOn}
          </span>
        </span>
        <span className="text-base">
          {total}개 중 {done}개 확인
        </span>
      </span>
      <span
        aria-hidden
        style={{
          display: "block",
          background: "var(--hairline-soft)",
          height: 8,
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <span
          style={{
            display: "block",
            background: "var(--ink)",
            height: "100%",
            width: `${(done / total) * 100}%`,
            borderRadius: 4,
          }}
        />
      </span>
    </Link>
  );
}
