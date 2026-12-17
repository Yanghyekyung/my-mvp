import { io } from "next/cache";
import { judgeEntry } from "@/lib/entry";
import { createClient } from "@/lib/supabase/server";
import { ItemCheck } from "./Checks";
import SourceNote from "./SourceNote";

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

  // 작성 시기 값이 갈리거나 공식 출처가 없으면 "확인됨"을 붙이지 않는다 (D11).
  const unclear = rows?.length ? !judgeEntry(rows, 0).confirmed : false;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-bold">
        <ItemCheck itemKey="arrival_card">입국신고서</ItemCheck>
      </h2>
      {error ? (
        // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
        <p role="alert" className="text-red-600">
          신고서 정보를 불러오지 못했습니다.
        </p>
      ) : !rows?.length ? (
        <p>
          자료 없음 · 공식 안내를 확인하지 못했습니다 (신고서가 필요 없다는 뜻은
          아닙니다)
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.id}>
              <p>
                <strong>{row.detail_text}</strong>
              </p>
              <p className="text-sm">작성 시기: {row.value_text}</p>
              {row.apply_url && (
                <a
                  href={row.apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm underline"
                >
                  공식 사이트에서 작성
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
                logAs="arrival_card"
                unclear={unclear}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
