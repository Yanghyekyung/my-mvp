"use client";

// 메인 시안용 만들기 폼. 저장하지 않고, 나라를 고르면 지역이 풀리는 것만 보여 준다.
import { useState } from "react";
import { primaryButton } from "../_mock/tokens";

const COUNTRIES = [
  { code: "JP", name: "일본", cities: ["도쿄", "오사카", "후쿠오카", "삿포로", "오키나와(나하)"] },
  { code: "VN", name: "베트남", cities: ["하노이", "호찌민", "다낭", "나트랑"] },
  { code: "FR", name: "프랑스", cities: ["파리", "니스", "리옹"] },
  { code: "HK", name: "홍콩", cities: ["홍콩"] },
];

// 입력 칸: 바탕 --surface, 모서리 8px, 선 없음 (design.md "폼 화면")
const field =
  "w-full rounded-lg px-5 py-3 text-base outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";
const fieldStyle = { background: "var(--surface)", color: "var(--ink)" } as const;

export default function MockForm() {
  const [country, setCountry] = useState("");
  const cities = COUNTRIES.find((c) => c.code === country)?.cities ?? [];

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col"
      style={{ gap: "var(--gap)" }}
    >
      <label className="flex flex-col" style={{ gap: 8 }}>
        <span className="text-base" style={{ fontWeight: 600 }}>
          나라
        </span>
        <select
          required
          value={country}
          onChange={(event) => setCountry(event.target.value)}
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
      </label>
      <label className="flex flex-col" style={{ gap: 8 }}>
        <span className="text-base" style={{ fontWeight: 600 }}>
          지역
        </span>
        <select
          key={country}
          required
          disabled={cities.length === 0}
          defaultValue=""
          className={field}
          style={
            cities.length === 0
              ? { background: "var(--disabled-bg)", color: "var(--disabled-text)" }
              : fieldStyle
          }
        >
          <option value="" disabled>
            {country ? "지역을 고르세요" : "나라를 먼저 고르세요"}
          </option>
          {cities.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2" style={{ gap: "var(--gap)" }}>
        <label className="flex flex-col" style={{ gap: 8 }}>
          <span className="text-base" style={{ fontWeight: 600 }}>
            출발일
          </span>
          <input type="date" required className={field} style={fieldStyle} />
        </label>
        <label className="flex flex-col" style={{ gap: 8 }}>
          <span className="text-base" style={{ fontWeight: 600 }}>
            귀국일
          </span>
          <input type="date" required className={field} style={fieldStyle} />
        </label>
      </div>
      <p className="text-sm" style={{ color: "var(--ink-sub)" }}>
        한국 일반여권·관광 목적 전용
      </p>
      <button type="submit" style={primaryButton}>
        체크리스트 만들기
      </button>
    </form>
  );
}
