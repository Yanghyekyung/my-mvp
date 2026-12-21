// 상세 화면 제목 뒤에 까는 나라 대표 이미지 (2026-12-21, 메이커가 시험으로 필리핀부터).
// 사진은 Unsplash(Unsplash License: 무료, 출처 표기는 필수가 아니다)에서 받아 `public/countries/<나라 코드>.jpg`에 둔다.
// 화면에는 출처를 적지 않는다(2026-12-21, 메이커). `by`·`link`는 기록용이다.
// 여기에 없는 나라는 이미지 없이 지금처럼 보인다.
export const COUNTRY_IMAGES: Record<
  string,
  { src: string; by: string; link: string }
> = {
  PH: {
    src: "/countries/PH.jpg",
    by: "Eibner Saliba",
    link: "https://unsplash.com/photos/3T9dDY0WqDI",
  },
};
