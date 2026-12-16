// 외교부 여행경보 문구를 사람이 읽고 "어느 지역에 해당하는지" 정리한 표.
// 문구가 하나라도 달라지면 그 나라는 지역별로 나누지 않고 전체를 보여 준다.
export const REVIEWED_ON = "2026-12-16";

type Rule = {
  level: string;
  text: string;
  applies: string[] | "all";
  // 지역 안의 일부에만 해당할 때 붙이는 설명
  partly?: Record<string, string>;
};

const REVIEWS: Record<string, { cities: string[]; rules: Rule[] }> = {
  CN: {
    cities: ["상하이", "베이징", "칭다오", "광저우", "청두", "하얼빈"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "특별여행주의보 지정 지역을 제외한 지역",
        applies: "all",
      },
    ],
  },
  JP: {
    cities: ["도쿄", "오사카", "후쿠오카", "삿포로", "오키나와(나하)"],
    rules: [
      {
        level: "3단계 출국권고",
        text: "후쿠시마 원전 반경 30km 이내 및 일본 정부 지정 피난지시구역",
        applies: [],
      },
    ],
  },
  TH: {
    cities: ["방콕", "치앙마이", "푸껫", "파타야"],
    rules: [
      {
        level: "3단계 출국권고",
        text: "송클라 주 남부 말레이시아 접경지역, 파타니 주, 나라티왓 주, 얄라 주, 태국-캄보디아 국경 50km 이내",
        applies: [],
      },
      {
        level: "2단계 여행자제",
        text: "딱 주",
        applies: [],
      },
      {
        level: "1단계 여행유의",
        text: "2.3단계 및 특별여행주의보 발령 지역을 제외한 지역",
        applies: "all",
      },
    ],
  },
  HK: {
    cities: ["홍콩"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "전 지역",
        applies: "all",
      },
    ],
  },
  VN: {
    cities: ["하노이", "호찌민", "다낭", "나트랑"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "전 지역",
        applies: "all",
      },
    ],
  },
  PH: {
    cities: ["마닐라", "세부", "보라카이"],
    rules: [
      {
        level: "4단계 여행금지",
        text: "민다나오의 잠보앙가, 술루‧바실란 타위타위 군도",
        applies: [],
      },
      {
        level: "3단계 출국권고",
        text: "팔라완섬 2단계 지역(아볼란, 나라, 케손) 이남, 민다나오섬 일부(2단계 및 4단계 지역 제외)",
        applies: [],
      },
      {
        level: "2단계 여행자제",
        text: "1, 3, 4단계 지역을 제외한 지역 , 시아르가오주 및 다바오 카가얀데오로시, 라귄딩안 공항 및 N9 도로 일부",
        applies: ["마닐라"],
        partly: {"세부": "세부 시내 등 막탄섬이 아닌 곳에 해당합니다."},
      },
      {
        level: "1단계 여행유의",
        text: "수빅시, 보라카이섬, 보홀섬, 세부막탄섬(라푸라푸시)",
        applies: ["보라카이"],
        partly: {"세부": "막탄섬(라푸라푸시)에 해당합니다."},
      },
    ],
  },
  MY: {
    cities: ["쿠알라룸푸르", "코타키나발루", "페낭(조지타운)"],
    rules: [
      {
        level: "3단계 출국권고",
        text: "사바주 동부도서 지역 및 동부해안",
        applies: [],
      },
      {
        level: "2단계 여행자제",
        text: "사바주 동부 해안",
        applies: [],
      },
      {
        level: "1단계 여행유의",
        text: "3단계 지정 지역을 제외한 지역",
        applies: "all",
      },
    ],
  },
  ID: {
    cities: ["자카르타", "발리(덴파사르)", "욕야카르타"],
    rules: [
      {
        level: "2단계 여행자제",
        text: "서파푸아, 파푸아, 말루쿠, 아체",
        applies: [],
      },
      {
        level: "1단계 여행유의",
        text: "2단계 지정 지역을 제외한 지역",
        applies: "all",
      },
    ],
  },
  US: {
    cities: ["뉴욕", "로스앤젤레스", "샌프란시스코", "라스베이거스", "하와이(호놀룰루)"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "하와이 제외한 지역",
        applies: ["뉴욕", "로스앤젤레스", "샌프란시스코", "라스베이거스"],
      },
    ],
  },
  GB: {
    cities: ["런던", "에든버러", "맨체스터"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "전 지역",
        applies: "all",
      },
    ],
  },
  FR: {
    cities: ["파리", "니스", "리옹"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "전 지역",
        applies: "all",
      },
    ],
  },
  IT: {
    cities: ["로마", "밀라노", "베네치아", "피렌체"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "전 지역",
        applies: "all",
      },
    ],
  },
  ES: {
    cities: ["마드리드", "바르셀로나", "세비야"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "전 지역",
        applies: "all",
      },
    ],
  },
  CH: {
    cities: ["취리히", "제네바", "인터라켄"],
    rules: [
      {
        level: "1단계 여행유의",
        text: "전 지역",
        applies: "all",
      },
    ],
  },
  TR: {
    cities: ["이스탄불", "안탈리아", "카파도키아(괴레메)"],
    rules: [
      {
        level: "3단계 출국권고",
        text: "빙괼, 바트만, 시이르트, 시르나크, 하카리, 시리아의 국경 10km 이내 지역",
        applies: [],
      },
      {
        level: "2단계 여행자제",
        text: "가지안테프,샨르우르파,툰젤리,엘라지즈,디야르바키르,마르딘,반,비틀리스",
        applies: [],
      },
      {
        level: "1단계 여행유의",
        text: "2,3단계 및 특별여행주의보 지정 지역을 제외한 지역",
        applies: "all",
      },
    ],
  },
};

// 경보를 "선택한 지역에 해당"과 "다른 지역"으로 나눈다.
// 정리해 둔 내용과 지금 경보가 다르면 추측하지 않고 null을 돌려준다.
export function splitByRegion<T extends { level: string; region_text: string }>(
  countryCode: string,
  city: string,
  alerts: T[],
) {
  const review = REVIEWS[countryCode];
  if (!review || !review.cities.includes(city)) return null;

  const same = (rule: Rule, alert: T) =>
    rule.level === alert.level && rule.text === alert.region_text;
  if (!review.rules.every((rule) => alerts.some((a) => same(rule, a))))
    return null;

  const here: (T & { note?: string })[] = [];
  const elsewhere: T[] = [];
  for (const alert of alerts) {
    const rule = review.rules.find((r) => same(r, alert));
    if (!rule) return null;
    const note = rule.partly?.[city];
    if (note) here.push({ ...alert, note });
    else if (rule.applies === "all" || rule.applies.includes(city))
      here.push(alert);
    else elsewhere.push(alert);
  }
  return { here, elsewhere };
}
