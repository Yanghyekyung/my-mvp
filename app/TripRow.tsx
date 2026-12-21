import Link from "next/link";
import { card, sub } from "@/app/_ui/tokens";
import { COUNTRY_IMAGES } from "@/lib/countryImages";

// 표 한 줄: 왼쪽 이름·출발일, 오른쪽 "15개 중 n개 준비완료", 아래 진행 막대.
// action(삭제 버튼 등)을 주면 카드 안 맨 아래 오른쪽에 둔다. 버튼은 링크 안에 둘 수 없어서
// 이때는 카드(div) 안에 링크와 action 줄을 따로 둔다 (2026-12-21).
// 에어비앤비 목록 카드처럼 왼쪽에 나라 사진을 두고 오른쪽에 글자를 둔다 (2026-12-21, 메이커: "카드·사진 중심으로", "이미지를 좌측에 넣자").
// 사진이 없는 나라는 옅은 회색 바탕만 둔다.
// 진행 막대: 채움 --ink, 바탕 --track, 높이 8px, 모서리 4px (design.md)
export default function TripRow({
  id,
  place,
  departOn,
  countryCode,
  total,
  done,
  action,
}: {
  id: string;
  place: string;
  departOn: string;
  countryCode: string;
  // 기본 항목 + 내가 직접 추가한 항목
  total: number;
  done: number;
  action?: React.ReactNode;
}) {
  const image = COUNTRY_IMAGES[countryCode];
  const photo = (
    <span
      aria-hidden
      style={{
        display: "block",
        flex: "0 0 120px",
        // 글자 쪽 높이만큼 늘어난다
        minHeight: 120,
        background: image
          ? `url(${image.src}) center / cover`
          : "var(--hairline-soft)",
      }}
    />
  );
  const body = (
    <>
      <span className="flex flex-col" style={{ gap: 8 }}>
        <span className="text-base" style={{ fontWeight: 600 }}>
          {place}
        </span>
        <span className="text-sm" style={sub}>
          출발일 {departOn}
        </span>
        <span className="text-sm">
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
  // 카드: 사진은 왼쪽 가장자리까지, 글자는 안쪽 여백 안에 둔다.
  const cardStyle = { ...card, padding: 0, overflow: "hidden" } as const;
  const textBox = {
    display: "flex",
    flex: 1,
    minWidth: 0,
    flexDirection: "column",
    justifyContent: "center",
    gap: "var(--gap)",
    padding: "var(--gap) var(--pad)",
  } as const;
  if (!action)
    return (
      <Link href={`/trips/${id}`} className="flex" style={cardStyle}>
        {photo}
        <span style={textBox}>{body}</span>
      </Link>
    );
  // 삭제 버튼은 링크 안에 둘 수 없어서 글자 칸 아래 오른쪽에 따로 둔다.
  return (
    <div className="flex" style={cardStyle}>
      {photo}
      <div className="flex flex-1 flex-col" style={{ minWidth: 0 }}>
        <Link href={`/trips/${id}`} className="flex flex-1" style={{ minWidth: 0 }}>
          <span style={textBox}>{body}</span>
        </Link>
        <div className="flex justify-end" style={{ padding: "0 var(--pad) var(--gap)" }}>
          {action}
        </div>
      </div>
    </div>
  );
}
