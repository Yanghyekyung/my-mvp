import { io } from "next/cache";
import { judgeEntry } from "@/lib/entry";
import { createClient } from "@/lib/supabase/server";
import { badgesFor, InfoRow, RowText, SourceLine } from "./ui";

// 위험지역이 아닌 정보는 30일이 지나면 오래된 것으로 본다 (decisions.md D8).
const MAX_AGE_DAYS = 30;

const KINDS = [
  { kind: "plug", title: "변환 플러그" },
  { kind: "restriction_medicine", title: "의약품 반입" },
  { kind: "restriction_food", title: "음식 반입" },
];

// 세 줄(변환 플러그, 의약품 반입, 음식 반입)을 형제로 돌려준다.
export default async function CountryItems({
  countryCode,
  countryName,
}: {
  countryCode: string;
  countryName: string;
}) {
  await io();
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("country_info")
    .select(
      "id, kind, value_text, detail_text, stay_days, source_name, source_url, is_official, checked_on",
    )
    .eq("country_code", countryCode)
    .in(
      "kind",
      KINDS.map((k) => k.kind),
    )
    .order("is_official", { ascending: false })
    .order("id");

  // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
  if (error)
    return <RowText alert>나라별 준비물을 불러오지 못했습니다.</RowText>;

  return KINDS.map(({ kind, title }) => {
    const found = rows.filter((row) => row.kind === kind);
    if (found.length === 0)
      return (
        <InfoRow
          key={kind}
          itemKey={kind}
          name={title}
          headline={`${countryName} 지역은 서비스 준비중이에요`}
        />
      );
    const unclear = !judgeEntry(found, 0).confirmed;

    return (
      <InfoRow
        key={kind}
        itemKey={kind}
        name={title}
        headline={found.map((row) => row.value_text).join(" / ")}
        badges={badgesFor(
          found.map((row) => ({
            checkedAt: row.checked_on,
            maxAgeDays: MAX_AGE_DAYS,
            unclear,
          })),
        )}
      >
        {found.map((row) => (
          <div key={row.id} className="flex flex-col" style={{ gap: 8 }}>
            {row.detail_text && <p className="text-base">{row.detail_text}</p>}
            <SourceLine
              name={row.source_name}
              official={row.is_official}
              checkedAt={row.checked_on}
              sourceUrl={row.source_url}
            />
          </div>
        ))}
      </InfoRow>
    );
  });
}
