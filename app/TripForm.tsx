"use client";

import { startTransition, useActionState, useState } from "react";
import { createTrip } from "./actions";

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
      className="flex flex-col gap-3"
    >
      <label className="flex flex-col gap-1">
        나라
        <select
          name="country_code"
          required
          value={countryCode}
          onChange={(event) => setCountryCode(event.target.value)}
          className="rounded border p-2"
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
      </label>
      <label className="flex flex-col gap-1">
        지역
        {/* 나라를 바꾸면 고른 지역을 비운다. 지역이 하나뿐이면 미리 고른다. */}
        <select
          key={countryCode}
          name="city_id"
          required
          disabled={cities.length === 0}
          defaultValue={cities.length === 1 ? cities[0].id : ""}
          className="rounded border p-2 disabled:opacity-50"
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
      </label>
      <label className="flex flex-col gap-1">
        출발일
        <input type="date" name="depart_on" required className="rounded border p-2" />
      </label>
      <label className="flex flex-col gap-1">
        귀국일
        <input type="date" name="return_on" required className="rounded border p-2" />
      </label>
      <p className="text-sm text-gray-600">한국 일반여권·관광 목적 전용</p>
      {state.error && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded border px-4 py-2 disabled:opacity-50"
      >
        {pending ? "저장 중…" : "체크리스트 만들기"}
      </button>
    </form>
  );
}
