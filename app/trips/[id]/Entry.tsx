import { io } from "next/cache";
import { judgeEntry } from "@/lib/entry";
import { createClient } from "@/lib/supabase/server";
import { ItemCheck } from "./Checks";
import SourceNote from "./SourceNote";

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

  const judged = rows?.length ? judgeEntry(rows, stay) : null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-bold">
        <ItemCheck itemKey="entry">입국 사전 절차</ItemCheck>
      </h2>
      {error ? (
        // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
        <p role="alert" className="text-red-600">
          입국 정보를 불러오지 못했습니다.
        </p>
      ) : !judged ? (
        <p>자료 없음 · 기준이 불명확함</p>
      ) : (
        <>
          {judged.exceededLimit !== null && (
            <p role="alert" className="font-bold text-red-600">
              체류 {stay}일은 비자 없이 머물 수 있는 {judged.exceededLimit}일을 넘습니다.
              비자가 필요한지 확인하세요.
            </p>
          )}
          {!judged.confirmed && (
            <p className="text-sm text-amber-700">
              하나로 확인되지 않아 출처별로 보여 줍니다. 체류 일수는 판정하지
              않습니다.
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {rows!.map((row) => (
              <li key={row.id}>
                <p>
                  <strong>{row.value_text}</strong>
                  {row.stay_days !== null && ` · ${row.stay_days}일`}
                </p>
                {row.detail_text && <p className="text-sm">{row.detail_text}</p>}
                {row.apply_url && (
                  <a
                    href={row.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm underline"
                  >
                    신청하는 곳
                  </a>
                )}
                <p className="text-sm text-gray-600">
                  {row.source_name}
                  {!row.is_official && " (공식 출처 아님)"}
                </p>
                <SourceNote
                  sourceUrl={row.source_url}
                  checkedAt={row.checked_on}
                  maxAgeDays={MAX_AGE_DAYS}
                  logAs="entry"
                  unclear={!judged.confirmed}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
