import Link from "next/link";
import { card, sub } from "@/app/_ui/tokens";

// 표 한 줄: 왼쪽 이름·출발일, 오른쪽 "15개 중 n개 준비완료", 아래 진행 막대.
// action(삭제 버튼 등)을 주면 카드 안 맨 아래 오른쪽에 둔다. 버튼은 링크 안에 둘 수 없어서
// 이때는 카드(div) 안에 링크와 action 줄을 따로 둔다 (2026-12-21).
// 진행 막대: 채움 --ink, 바탕 --track, 높이 8px, 모서리 4px (design.md)
export default function TripRow({
  id,
  place,
  departOn,
  total,
  done,
  action,
}: {
  id: string;
  place: string;
  departOn: string;
  // 기본 항목 + 내가 직접 추가한 항목
  total: number;
  done: number;
  action?: React.ReactNode;
}) {
  const body = (
    <>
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
          {total}개 중 {done}개 준비완료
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
    </>
  );
  if (!action)
    return (
      <Link
        href={`/trips/${id}`}
        className="flex flex-col"
        style={{ ...card, gap: "var(--gap)" }}
      >
        {body}
      </Link>
    );
  return (
    <div className="flex flex-col" style={{ ...card, gap: "var(--gap)" }}>
      <Link
        href={`/trips/${id}`}
        className="flex flex-col"
        style={{ gap: "var(--gap)" }}
      >
        {body}
      </Link>
      <div className="flex justify-end">{action}</div>
    </div>
  );
}
