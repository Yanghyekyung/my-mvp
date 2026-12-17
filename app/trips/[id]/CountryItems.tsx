import { io } from "next/cache";
import { judgeEntry } from "@/lib/entry";
import { createClient } from "@/lib/supabase/server";
import { ItemCheck } from "./Checks";
import SourceNote from "./SourceNote";

// 위험지역이 아닌 정보는 30일이 지나면 오래된 것으로 본다 (decisions.md D8).
const MAX_AGE_DAYS = 30;

const KINDS = [
  { kind: "plug", title: "변환 플러그" },
  { kind: "restriction_medicine", title: "의약품 반입" },
  { kind: "restriction_food", title: "음식 반입" },
];

export default async function CountryItems({
  countryCode,
}: {
  countryCode: string;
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

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-bold">나라별 준비물</h2>
      {error ? (
        // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
        <p role="alert" className="text-red-600">
          나라별 준비물을 불러오지 못했습니다.
        </p>
      ) : (
        KINDS.map(({ kind, title }) => {
          const found = rows.filter((row) => row.kind === kind);
          const confirmed =
            found.length > 0 && judgeEntry(found, 0).confirmed;

          return (
            <div key={kind} className="flex flex-col gap-1">
              <h3 className="text-sm font-bold text-gray-600">
                <ItemCheck itemKey={kind}>{title}</ItemCheck>
              </h3>
              {found.length === 0 ? (
                <p>공식 안내를 확인하지 못했습니다</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {found.map((row) => (
                    <li key={row.id}>
                      <p className="font-bold">{row.value_text}</p>
                      {row.detail_text && (
                        <p className="text-sm">{row.detail_text}</p>
                      )}
                      <p className="text-sm text-gray-600">
                        {row.source_name}
                        {!row.is_official && " (공식 출처 아님)"}
                      </p>
                      <SourceNote
                        sourceUrl={row.source_url}
                        checkedAt={row.checked_on}
                        maxAgeDays={MAX_AGE_DAYS}
                        unclear={!confirmed}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })
      )}
    </section>
  );
}
