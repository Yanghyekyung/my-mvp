// 나라 대표 이미지 (2026-12-21, 메이커가 시험으로 필리핀부터 → "이미지 전체 불러오자").
// 필리핀은 Unsplash(Unsplash License), 나머지는 Pixabay(Pixabay Content License: 무료, 출처 표기 필요 없음)에서 받아 `public/countries/<나라 코드>.jpg`에 둔다.
// 받는 법: scripts/fetch-country-images.mjs (PIXABAY_API_KEY는 .env.local에만).
// 작가·사진 주소는 lib/countryImages.json에 기록한다. 화면에는 출처를 적지 않는다(2026-12-21, 메이커).
// 여기에 없는 나라는 이미지 없이 지금처럼 보인다.
import credits from "./countryImages.json";

export const COUNTRY_IMAGES: Record<
  string,
  { src: string; by: string; link: string }
> = Object.fromEntries(
  Object.entries(credits).map(([code, credit]) => [
    code,
    { src: `/countries/${code}.jpg`, ...credit },
  ]),
);
