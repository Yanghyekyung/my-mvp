// 보조배터리 기내 반입 기준. 국토교통부 보도자료(2026-04-08, 4월 20일 시행)를 2026-12-19에 읽고 옮겼다.
// 개수(1인당 2개)는 넣지 않았다. 메이커가 용량·위탁 두 줄만, 출처 표시 없이 넣기로 했다. (docs/slices.md S17)
// 출처: https://www.korea.kr/briefing/pressReleaseView.do?newsId=156753374 (2026-12-19 확인)

export default function PowerBankNotes() {
  return (
    <>
      <p className="text-base">용량: 개당 160Wh(약 4만 3000mAh) 이하여야 해요.</p>
      <p className="text-base">
        위탁 수하물: 부칠 수 없어요. 반드시 기내에 직접 들고 타야 해요.
      </p>
    </>
  );
}
