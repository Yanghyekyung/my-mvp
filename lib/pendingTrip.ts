// 로그인하기 전에 고른 나라·지역·여행기간을 로그인 뒤까지 들고 가는 쿠키 (2026-12-21).
// 만들기 화면이 쿠키를 적고, 로그인이 끝나면 /trips/resume이 읽어서 준비물 리스트를 만든다.
// 쿠키는 사용자가 고칠 수 있으니 읽을 때 형식만 보고, 값 검사는 만들 때(createTripFor) 한다.
export const PENDING_TRIP_COOKIE = "pending_trip";
export const PENDING_TRIP_MAX_AGE = 30 * 60; // 30분

export type PendingTrip = {
  countryCode: string;
  cityId: string;
  departOn: string;
  returnOn: string;
};

export function parsePendingTrip(raw: string | undefined): PendingTrip | null {
  if (!raw) return null;
  for (const text of [raw, safeDecode(raw)]) {
    try {
      const value = JSON.parse(text) as Record<string, unknown>;
      const { c, i, d, r } = value;
      if (
        typeof c === "string" &&
        typeof i === "string" &&
        typeof d === "string" &&
        typeof r === "string"
      )
        return { countryCode: c, cityId: i, departOn: d, returnOn: r };
    } catch {
      // 다음 후보로
    }
  }
  return null;
}

function safeDecode(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

// 브라우저에서 쓰는 쪽
export function pendingTripCookie(trip: PendingTrip) {
  const value = encodeURIComponent(
    JSON.stringify({
      c: trip.countryCode,
      i: trip.cityId,
      d: trip.departOn,
      r: trip.returnOn,
    }),
  );
  return `${PENDING_TRIP_COOKIE}=${value}; path=/; max-age=${PENDING_TRIP_MAX_AGE}; samesite=lax`;
}
