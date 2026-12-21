// 나라 대표 사진을 Pixabay에서 받아 public/countries/<코드>.jpg로 저장한다 (2026-12-21, 메이커: "Pixabay로 바꿔서 받자").
// 쓰는 법: .env.local에 PIXABAY_API_KEY=... 를 넣고
//   node --env-file=.env.local scripts/fetch-country-images.mjs
// - 이미 사진이 있는 나라는 건너뛴다(필리핀은 Unsplash 사진 그대로). 중간에 멈춰도 다시 돌리면 이어서 받는다.
// - Pixabay는 1분에 100번까지라 나라당 1번씩 부르고 조금씩 쉰다. 막히면 멈춘다.
// - 사진은 가로 800px JPEG로 줄여 저장한다(한 장 100KB 안팎).
// - 작가와 사진 주소는 lib/countryImages.json에 적는다. 화면에는 보이지 않는다(메이커 결정).
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import sharp from "sharp";

const KEY = process.env.PIXABAY_API_KEY;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!KEY) {
  console.error("PIXABAY_API_KEY가 .env.local에 없습니다.");
  process.exit(1);
}
const JSON_PATH = "lib/countryImages.json";
const DIR = "public/countries";
await mkdir(DIR, { recursive: true });

const credits = JSON.parse(await readFile(JSON_PATH, "utf8"));
const en = new Intl.DisplayNames(["en"], { type: "region" });
// 이름이 길어 검색 결과가 없는 나라는 짧은 검색어를 쓴다.
const QUERY = {
  AG: "Antigua", BA: "Bosnia", CD: "Congo river", KN: "Saint Kitts",
  ST: "Sao Tome", TT: "Trinidad", VC: "Saint Vincent Caribbean",
};

const res = await fetch(`${SUPABASE_URL}/rest/v1/countries?select=code,name_ko&order=code`, {
  headers: { apikey: ANON, Authorization: `Bearer ${ANON}` },
});
if (!res.ok) throw new Error(`나라 목록을 읽지 못했습니다 (${res.status})`);
const countries = await res.json();

const exists = (p) => access(p).then(() => true, () => false);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let done = 0;
for (const { code, name_ko } of countries) {
  const file = `${DIR}/${code}.jpg`;
  if (await exists(file)) continue;
  const name = QUERY[code] ?? en.of(code);

  const url =
    `https://pixabay.com/api/?key=${KEY}&q=${encodeURIComponent(`${name} landscape`)}` +
    `&image_type=photo&orientation=horizontal&safesearch=true&min_width=1000&per_page=3`;
  const search = await fetch(url);
  if (search.status === 429) {
    console.log(`한도에 닿았습니다. 1분 뒤 다시 돌려 주세요. (이번에 ${done}장 받음)`);
    process.exit(0);
  }
  if (!search.ok) {
    console.log(`${code} ${name_ko}: 검색 실패 (${search.status})`);
    continue;
  }
  const hit = (await search.json()).hits?.[0];
  if (!hit) {
    console.log(`${code} ${name_ko}: 검색 결과 없음`);
    await sleep(700);
    continue;
  }
  // 사진 서버도 한도에 닿으면 429를 준다. 잠깐 쉬었다가 다시 받는다.
  let img = await fetch(hit.largeImageURL);
  for (let retry = 0; img.status === 429 && retry < 4; retry += 1) {
    await sleep(20000);
    img = await fetch(hit.largeImageURL);
  }
  if (!img.ok) {
    console.log(`${code} ${name_ko}: 사진 받기 실패 (${img.status})`);
    continue;
  }
  await sharp(Buffer.from(await img.arrayBuffer()))
    .resize({ width: 800, withoutEnlargement: true })
    .jpeg({ quality: 75 })
    .toFile(file);
  credits[code] = { by: hit.user, link: hit.pageURL, source: "Pixabay" };
  await writeFile(JSON_PATH, JSON.stringify(credits, null, 2) + "\n");
  done += 1;
  console.log(`${code} ${name_ko}: ${hit.user}`);
  await sleep(700);
}
console.log(`끝났습니다. 이번에 ${done}장 받음.`);
