// 목업 움직임: CSS @keyframes를 시각(초)으로 적어서 만든다.
// 한 바퀴는 LOOP초, 한 동작(누르기·화면 바뀜)은 0.3초 안팎. (랜딩 요청 2026-12-19: 4~6초, 0.3초)
export const LOOP = 5.6;
export const STEP = 0.3;

type Decl = Record<string, string>;
export type Stop = [time: number, decl: Decl];

const pct = (seconds: number) => `${+((seconds / LOOP) * 100).toFixed(3)}%`;

// 시각마다 값을 적는다. 사이는 직선으로 이어진다. 첫 시각은 0, 마지막은 LOOP이어야 한다.
export function keyframes(name: string, stops: Stop[]) {
  const body = stops
    .map(
      ([time, decl]) =>
        `${pct(time)}{${Object.entries(decl)
          .map(([key, value]) => `${key}:${value}`)
          .join(";")}}`,
    )
    .join("");
  return `@keyframes ${name}{${body}}`;
}

// [시각, 값] 쌍으로 한 속성만 움직인다. 앞뒤 값은 자동으로 채운다.
export function track(
  name: string,
  prop: string,
  points: [time: number, value: string | number][],
) {
  const sorted = [...points].sort((a, b) => a[0] - b[0]);
  const stops: Stop[] = sorted.map(([time, value]) => [
    time,
    { [prop]: String(value) },
  ]);
  if (stops[0][0] > 0) stops.unshift([0, stops[0][1]]);
  if (stops[stops.length - 1][0] < LOOP)
    stops.push([LOOP, stops[0][1]]);
  return keyframes(name, stops);
}

// 손가락으로 누르는 동작: t초에 점이 생겼다가 0.3초 안에 사라진다.
export function tap(name: string, time: number) {
  const hidden = { opacity: "0", transform: "scale(.4)" };
  return keyframes(name, [
    [0, hidden],
    [time, hidden],
    [time + STEP / 2, { opacity: "1", transform: "scale(1)" }],
    [time + STEP, { opacity: "0", transform: "scale(1.15)" }],
    [LOOP, hidden],
  ]);
}

// 버튼 눌림: time초에 바탕이 --primary-active로 바뀌었다가 0.3초 뒤 돌아온다.
export function press(name: string, time: number) {
  const normal = { "background-color": "var(--primary)" };
  return keyframes(name, [
    [0, normal],
    [time, normal],
    [time + STEP / 2, { "background-color": "var(--primary-active)" }],
    [time + STEP, normal],
    [LOOP, normal],
  ]);
}
