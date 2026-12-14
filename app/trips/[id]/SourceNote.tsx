import { isStale, todayInKorea } from "@/lib/trip";

// 정보 항목에 붙이는 "출처 링크 + 확인 기준일 + 상태"
export default function SourceNote({
  sourceUrl,
  checkedAt,
  maxAgeDays,
}: {
  sourceUrl: string;
  checkedAt: string;
  maxAgeDays: number;
}) {
  const stale = isStale(checkedAt, maxAgeDays);

  return (
    <p className="flex flex-wrap gap-x-2 text-sm text-gray-600">
      <span className={stale ? "font-bold text-amber-700" : "text-green-700"}>
        {stale ? "확인한 지 오래됨" : "확인됨"}
      </span>
      <span>확인 기준일 {todayInKorea(new Date(checkedAt))}</span>
      <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
        출처
      </a>
    </p>
  );
}
