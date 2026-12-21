import { io } from "next/cache";
import { judgeEntry } from "@/lib/entry";
import { createClient } from "@/lib/supabase/server";
import { bold, sub } from "@/app/_ui/tokens";
import { badgesFor, InfoRow, SourceLine } from "./ui";

// 위험지역이 아닌 정보는 30일이 지나면 오래된 것으로 본다 (decisions.md D8).
const MAX_AGE_DAYS = 30;

export default async function Entry({
  countryCode,
  stay,
}: {
  countryCode: string;
  stay: number;
}) {
  await io();
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("country_info")
    .select(
      "id, value_text, detail_text, stay_days, apply_url, source_name, source_url, is_official, checked_on",
    )
    .eq("country_code", countryCode)
    .eq("kind", "entry")
    .order("is_official", { ascending: false })
    .order("id");

  const name = "입국 사전 절차";
  // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
  if (error)
    return (
      <InfoRow
        itemKey="entry"
        name={name}
        headline="입국 정보를 불러오지 못했습니다."
        headlineAlert
      />
    );
  if (!rows?.length)
    return (
      <InfoRow
        itemKey="entry"
        name={name}
        headline="자료 없음 · 공식 안내를 확인하지 못했습니다 (비자가 필요 없다는 뜻은 아닙니다)"
        badges={["기준이 불명확함"]}
      />
    );

  const judged = judgeEntry(rows, stay);

  return (
    <InfoRow
      itemKey="entry"
      name={name}
      headline={rows
        .map(
          (row) =>
            `${row.value_text}${row.stay_days !== null ? ` · ${row.stay_days}일` : ""}`,
        )
        .join(" / ")}
      notice={
        judged.exceededLimit !== null &&
        `체류 ${stay}일은 비자 없이 머물 수 있는 ${judged.exceededLimit}일을 넘습니다. 비자가 필요한지 확인하세요.`
      }
      badges={badgesFor(
        rows.map((row) => ({
          checkedAt: row.checked_on,
          maxAgeDays: MAX_AGE_DAYS,
          unclear: !judged.confirmed,
        })),
      )}
    >
      {!judged.confirmed && (
        <p className="text-sm" style={sub}>
          하나로 확인되지 않아 출처별로 보여 줍니다. 체류 일수는 판정하지
          않습니다.
        </p>
      )}
      {rows.map((row) => (
        <div key={row.id} className="flex flex-col" style={{ gap: 8 }}>
          <p className="text-base" style={bold}>
            {row.value_text}
            {row.stay_days !== null && ` · ${row.stay_days}일`}
          </p>
          {row.detail_text && <p className="text-base">{row.detail_text}</p>}
          {row.apply_url && (
            <a
              href={row.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base underline"
              style={bold}
            >
              신청하는 곳
            </a>
          )}
          <SourceLine
            name={row.source_name}
            official={row.is_official}
            checkedAt={row.checked_on}
            sourceUrl={row.source_url}
            logAs="entry"
          />
        </div>
      ))}
    </InfoRow>
  );
}
