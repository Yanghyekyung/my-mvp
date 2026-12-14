"use client";

import { startTransition, useActionState } from "react";
import { createTrip } from "./actions";

export default function TripForm({
  countries,
}: {
  countries: { code: string; name_ko: string }[];
}) {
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
        목적지
        <select
          name="country_code"
          required
          defaultValue=""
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
