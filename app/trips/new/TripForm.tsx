"use client";

import { startTransition, useActionState, useState } from "react";
import {
  disabledButton,
  errorText,
  primaryButton,
  primaryButtonClass,
} from "@/app/_ui/tokens";
import { createTrip } from "@/app/actions";
import { todayInKorea } from "@/lib/trip";
import { DateRangePicker } from "@/app/_ui/DateRangePicker";
import { Icon } from "@/app/_ui/Icon";

// 입력 칸 (Airbnb text-input): 흰 바탕, 1px --hairline 선, 모서리 8px, 높이 56px.
// 포커스는 선이 2px --ink로 굵어진다. 비활성 칸은 --surface-soft 바탕.
const field =
  "w-full rounded-[var(--radius-input)] border border-[color:var(--hairline)] bg-white px-3 py-3.5 text-base text-[color:var(--ink)] outline-none focus:border-[color:var(--ink)] focus:outline-2 focus:-outline-offset-1 focus:outline-[color:var(--ink)] disabled:bg-[color:var(--surface-soft)] disabled:text-[color:var(--muted-soft)]";
const fieldStyle = { minHeight: 56 } as const;
const disabledFieldStyle = fieldStyle;
// 라벨: 입력 칸 위에 caption(14px 500), --muted
// 선택 칸 오른쪽 화살표: Material expand_more. 브라우저 기본 화살표(appearance-none으로 끔) 대신 쓴다.
// 오른쪽 12px = 칸 왼쪽 안쪽 여백(px-3)과 같다. 글자가 화살표 밑으로 들어가지 않게 select에 pr-12를 준다.
const selectClass = `${field} appearance-none pr-12`;
function SelectBox({
  disabled = false,
  children,
}: {
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className="relative flex">
      {children}
      <span
        className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2"
        style={{ color: disabled ? "var(--muted-soft)" : "var(--ink)" }}
      >
        <Icon name="expand_more" />
      </span>
    </span>
  );
}

const label = "flex flex-col";
const labelText = "text-sm";
const labelStyle = { fontWeight: 500, color: "var(--muted)" } as const;

export default function TripForm({
  countries,
}: {
  countries: {
    code: string;
    name_ko: string;
    cities: { id: number; name_ko: string }[];
  }[];
}) {
  const [countryCode, setCountryCode] = useState("");
  const [departOn, setDepartOn] = useState("");
  const [returnOn, setReturnOn] = useState("");
  const cities =
    countries.find((country) => country.code === countryCode)?.cities ?? [];
  const [state, formAction, pending] = useActionState(createTrip, {
    error: null,
  });

  return (
    <form
      action={formAction}
      // action만 쓰면 저장 뒤 입력값이 지워진다. 오류가 나도 값을 남긴다.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="flex flex-col"
      style={{ gap: "var(--gap)" }}
    >
      <label className={label} style={{ gap: 8 }}>
        <span className={labelText} style={labelStyle}>
          나라
        </span>
        <SelectBox>
          <select
            name="country_code"
            required
            value={countryCode}
            onChange={(event) => setCountryCode(event.target.value)}
            className={selectClass}
            style={fieldStyle}
          >
            <option value="" disabled>
              나라를 고르세요
            </option>
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name_ko}
              </option>
            ))}
          </select>
        </SelectBox>
      </label>
      <label className={label} style={{ gap: 8 }}>
        <span className={labelText} style={labelStyle}>
          지역
        </span>
        {/* 나라를 바꾸면 고른 지역을 비운다. 지역이 하나뿐이면 미리 고른다. */}
        <SelectBox disabled={cities.length === 0}>
          <select
            key={countryCode}
            name="city_id"
            required
            disabled={cities.length === 0}
            defaultValue={cities.length === 1 ? cities[0].id : ""}
            className={selectClass}
            style={cities.length === 0 ? disabledFieldStyle : fieldStyle}
          >
            <option value="" disabled>
              {countryCode ? "지역을 고르세요" : "나라를 먼저 고르세요"}
            </option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name_ko}
              </option>
            ))}
          </select>
        </SelectBox>
      </label>
      <DateRangePicker
        label="여행기간"
        nameStart="depart_on"
        nameEnd="return_on"
        start={departOn}
        end={returnOn}
        onChange={(start, end) => {
          setDepartOn(start);
          setReturnOn(end);
        }}
        min={todayInKorea()}
        fieldClass={field}
        fieldStyle={fieldStyle}
      />
      <p className="text-sm" style={{ color: "var(--muted)" }}>
        한국 일반여권·관광 목적 전용
      </p>
      {state.error && (
        <p role="alert" className="text-base" style={errorText}>
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={pending ? "" : primaryButtonClass}
        style={pending ? disabledButton : primaryButton}
      >
        {pending ? "저장 중…" : "체크리스트 만들기"}
      </button>
    </form>
  );
}
