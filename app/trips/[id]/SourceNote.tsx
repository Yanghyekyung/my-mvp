import { isStale, todayInKorea } from "@/lib/trip";
import SourceLink from "./SourceLink";

// 정보 항목에 붙이는 "출처 링크 + 확인 기준일 + 상태"
export default function SourceNote({
  sourceUrl,
  checkedAt,
  maxAgeDays,
  unclear = false,
  logAs,
}: {
  sourceUrl: string;
  checkedAt: string;
  maxAgeDays: number;
  // 공식 출처가 없거나 값이 갈리면 "확인됨"을 붙이지 않는다.
  unclear?: boolean;
  // 주면 출처를 누른 것을 이 항목 이름으로 남긴다 (slices.md S9).
  logAs?: "risk" | "entry" | "arrival_card";
}) {
  const stale = isStale(checkedAt, maxAgeDays);

  return (
    <p className="flex flex-wrap gap-x-2 text-sm text-gray-600">
      {unclear && (
        <span className="font-bold text-amber-700">기준이 불명확함</span>
      )}
      {stale ? (
        <span className="font-bold text-amber-700">확인한 지 오래됨</span>
      ) : (
        !unclear && <span className="text-green-700">확인됨</span>
      )}
      <span>확인 기준일 {todayInKorea(new Date(checkedAt))}</span>
      {logAs ? (
        <SourceLink href={sourceUrl} itemKey={logAs} />
      ) : (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          출처
        </a>
      )}
    </p>
  );
}
