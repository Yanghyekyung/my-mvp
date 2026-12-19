import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { badgesFor, InfoRow } from "./ui";

// 위험지역이 아닌 정보는 30일이 지나면 오래된 것으로 본다 (decisions.md D8).
const MAX_AGE_DAYS = 30;

// 여권 한 줄: 나라마다 입국할 때 여권이 몇 개월 남아 있어야 하는지를 서브문구로 보여 준다.
// country_info의 kind = 'passport' 줄을 읽는다. 줄이 없는 나라는 "자료 없음"이다.
export default async function Passport({ countryCode }: { countryCode: string }) {
  await io();
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("country_info")
    .select("value_text, is_official, checked_on")
    .eq("country_code", countryCode)
    .eq("kind", "passport")
    .order("is_official", { ascending: false })
    .order("id");

  const name = "여권";
  // 못 읽은 것을 "자료 없음"으로 보이게 하지 않는다.
  if (error)
    return (
      <InfoRow
        itemKey="passport"
        name={name}
        headline="여권 유효기간 기준을 불러오지 못했습니다."
        headlineAlert
      />
    );
  if (!rows?.length)
    return (
      <InfoRow
        itemKey="passport"
        name={name}
        headline="이 나라의 유효기간 기준은 자료 없음. 출발 전에 항공사나 대사관에 확인하세요."
        badges={["기준이 불명확함"]}
      />
    );

  // 값이 갈리거나 공식 출처가 없으면 "기준이 불명확함" (Entry와 같은 규칙)
  const unclear =
    new Set(rows.map((r) => r.value_text)).size > 1 ||
    !rows.some((r) => r.is_official);

  return (
    <InfoRow
      itemKey="passport"
      name={name}
      headline={rows.map((r) => r.value_text).join(" / ")}
      // 정상이면 배지도, 펼치는 본문·출처도 보이지 않는다. 문제가 있을 때만 배지를 붙인다.
      badges={badgesFor(
        rows.map((row) => ({
          checkedAt: row.checked_on,
          maxAgeDays: MAX_AGE_DAYS,
          unclear,
        })),
      )}
    />
  );
}
