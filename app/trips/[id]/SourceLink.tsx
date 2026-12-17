"use client";

import { logSourceClick } from "@/app/actions";
import { useTripId } from "./Checks";

// 출처를 열어 본 것을 남긴다. 링크는 기록을 기다리지 않고 바로 열린다.
export default function SourceLink({
  href,
  itemKey,
}: {
  href: string;
  itemKey: "risk" | "entry" | "arrival_card";
}) {
  const tripId = useTripId();

  function log() {
    logSourceClick(tripId, itemKey).catch(() => {});
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline"
      onClick={log}
      // 가운데 버튼으로 새 탭에 여는 경우
      onAuxClick={(event) => event.button === 1 && log()}
    >
      출처
    </a>
  );
}
