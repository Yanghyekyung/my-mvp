"use client";

// 만들기 시안 공용: 예시 나라·지역, 입력 칸 모양, 날짜 검사. 저장하지 않는다.
import { primaryButton } from "../_mock/tokens";

export const COUNTRIES = [
  { code: "JP", name: "일본", cities: ["도쿄", "오사카", "후쿠오카", "삿포로", "오키나와(나하)"] },
  { code: "VN", name: "베트남", cities: ["하노이", "호찌민", "다낭", "나트랑"] },
  { code: "FR", name: "프랑스", cities: ["파리", "니스", "리옹"] },
  { code: "TH", name: "태국", cities: ["방콕", "치앙마이", "푸껫", "파타야"] },
  { code: "HK", name: "홍콩", cities: ["홍콩"] },
];

// 입력 칸: 바탕 --surface, 모서리 8px, 선 없음. 포커스는 2px --ink 테두리 (design.md)
export const field =
  "w-full rounded-lg px-5 py-3 text-base outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";
export const fieldStyle = { background: "var(--surface)", color: "var(--ink)" } as const;
export const disabledFieldStyle = {
  background: "var(--disabled-bg)",
  color: "var(--disabled-text)",
} as const;
export const disabledButton = {
  ...primaryButton,
  background: "var(--disabled-bg)",
  color: "var(--disabled-text)",
} as const;

export function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col" style={{ gap: 8 }}>
      <span className="text-base" style={{ fontWeight: 600 }}>
        {text}
      </span>
      {children}
    </label>
  );
}

// 출발일과 귀국일을 모두 센다 (lib/trip.ts stayDays와 같다).
export function stay(depart: string, ret: string) {
  if (!depart || !ret) return null;
  const days = (Date.parse(ret) - Date.parse(depart)) / 86_400_000 + 1;
  return days >= 1 ? days : null;
}

export function dateError(depart: string, ret: string) {
  if (!depart || !ret) return null;
  if (ret < depart) return "귀국일은 출발일과 같거나 그 뒤여야 합니다.";
  return null;
}

export function Picks({
  country,
  setCountry,
  city,
  setCity,
}: {
  country: string;
  setCountry: (value: string) => void;
  city: string;
  setCity: (value: string) => void;
}) {
  const cities = COUNTRIES.find((c) => c.code === country)?.cities ?? [];
  return (
    <>
      <Label text="나라">
        <select
          value={country}
          onChange={(event) => {
            setCountry(event.target.value);
            setCity("");
          }}
          className={field}
          style={fieldStyle}
        >
          <option value="" disabled>
            나라를 고르세요
          </option>
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </Label>
      <Label text="지역">
        <select
          value={city}
          onChange={(event) => setCity(event.target.value)}
          disabled={cities.length === 0}
          className={field}
          style={cities.length === 0 ? disabledFieldStyle : fieldStyle}
        >
          <option value="" disabled>
            {country ? "지역을 고르세요" : "나라를 먼저 고르세요"}
          </option>
          {cities.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </Label>
    </>
  );
}

export function Dates({
  depart,
  setDepart,
  ret,
  setRet,
}: {
  depart: string;
  setDepart: (value: string) => void;
  ret: string;
  setRet: (value: string) => void;
}) {
  return (
    <div className="grid grid-cols-2" style={{ gap: "var(--gap)" }}>
      <Label text="출발일">
        <input type="date" value={depart} onChange={(e) => setDepart(e.target.value)} className={field} style={fieldStyle} />
      </Label>
      <Label text="귀국일">
        <input type="date" value={ret} onChange={(e) => setRet(e.target.value)} className={field} style={fieldStyle} />
      </Label>
    </div>
  );
}
