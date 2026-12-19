import { io } from "next/cache";
import { judgeEntry } from "@/lib/entry";
import { createClient } from "@/lib/supabase/server";
import { bold } from "@/app/_ui/tokens";
import { badgesFor, InfoRow, SourceLine } from "./ui";

// 위험지역이 아닌 정보는 30일이 지나면 오래된 것으로 본다 (decisions.md D8).
const MAX_AGE_DAYS = 30;

// 신고서 이름(detail_text)과 작성 시기 문구(value_text)를 그대로 보여 준다.
// 날짜 계산과 알림은 하지 않는다.
export default async function ArrivalCard({
  countryCode,
}: {
  countryCode: string;
}) {
  await io();
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("country_info")
    .select(
      "id, value_text, detail_text, stay_days, apply_url, source_name, source_url, is_official, checked_on",
    )
    .eq("country_code", countryCode)
    .eq("kind", "arrival_card")
    .order("is_official", { ascending: false })
    .order("id");

  const name = "입국신고서";
  // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
  if (error)
    return (
      <InfoRow
        itemKey="arrival_card"
        name={name}
        headline="신고서 정보를 불러오지 못했습니다."
        headlineAlert
      />
    );
  if (!rows?.length)
    return (
      <InfoRow
        itemKey="arrival_card"
        name={name}
        headline="자료 없음 · 공식 안내를 확인하지 못했습니다 (신고서가 필요 없다는 뜻은 아닙니다)"
        badges={["기준이 불명확함"]}
      />
    );

  // 작성 시기 값이 갈리거나 공식 출처가 없으면 "확인됨"을 붙이지 않는다 (D11).
  const unclear = !judgeEntry(rows, 0).confirmed;

  return (
    <InfoRow
      itemKey="arrival_card"
      name={name}
      headline={rows.map((row) => row.detail_text).join(" / ")}
      badges={badgesFor(
        rows.map((row) => ({
          checkedAt: row.checked_on,
          maxAgeDays: MAX_AGE_DAYS,
          unclear,
        })),
      )}
    >
      {rows.map((row) => (
        <div key={row.id} className="flex flex-col" style={{ gap: 8 }}>
          <p className="text-base">작성 시기: {row.value_text}</p>
          {row.apply_url && (
            <a
              href={row.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base underline"
              style={bold}
            >
              공식 사이트에서 작성
            </a>
          )}
          <SourceLine
            name={row.source_name}
            official={row.is_official}
            checkedAt={row.checked_on}
            sourceUrl={row.source_url}
            logAs="arrival_card"
          />
        </div>
      ))}
    </InfoRow>
  );
}
