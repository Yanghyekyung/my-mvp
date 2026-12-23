// 입국 사전 절차 판정 (decisions.md D7, D11)

export type InfoRow = {
  value_text: string;
  stay_days: number | null;
  is_official: boolean;
};

// 공식 출처가 1개 이상이고 값이 하나면 "확인됨". 그 밖은 확정하지 않는다(체류 일수를 판정하지 않는다).
// 체류 일수는 확인된 무비자 기간이 있을 때만 비교한다.
// "사전 신청"(ESTA·ETA)도 비자 없이 머무는 기간이라 같이 비교한다.
export function judgeEntry(rows: InfoRow[], stay: number) {
  const values = new Set(rows.map((r) => `${r.value_text}/${r.stay_days}`));
  const confirmed = values.size === 1 && rows.some((r) => r.is_official);
  const visaFree = ["무비자", "사전 신청"].includes(rows[0]?.value_text);
  const limit = confirmed && visaFree ? rows[0].stay_days : null;
  return { confirmed, exceededLimit: limit !== null && stay > limit ? limit : null };
}
