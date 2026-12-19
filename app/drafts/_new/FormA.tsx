"use client";

// 시안 A: 한 장짜리 폼. 네 칸을 한 화면에 두고, 아래에 "체류 n일"과 담기는 것을 바로 보여 준다.
import { useState } from "react";
import { primaryButton, sub } from "../_mock/tokens";
import { Dates, dateError, disabledButton, Picks, stay } from "./shared";

export default function FormA() {
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [depart, setDepart] = useState("");
  const [ret, setRet] = useState("");
  const days = stay(depart, ret);
  const error = dateError(depart, ret);
  const ready = Boolean(country && city && days);

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col"
      style={{ gap: "var(--gap)" }}
    >
      <Picks country={country} setCountry={setCountry} city={city} setCity={setCity} />
      <Dates depart={depart} setDepart={setDepart} ret={ret} setRet={setRet} />
      {error ? (
        <p role="alert" className="text-base">
          {error}
        </p>
      ) : (
        <p className="text-base" style={{ minHeight: "var(--pad)" }}>
          {days ? `체류 ${days}일 (출발일·귀국일 포함)` : ""}
        </p>
      )}
      <p className="text-sm" style={sub}>
        한국 일반여권·관광 목적 전용
      </p>
      <button type="submit" disabled={!ready} style={ready ? primaryButton : disabledButton}>
        체크리스트 만들기
      </button>
      <p className="text-sm" style={sub}>
        만들면 확인할 것 4개, 나라별 준비물 3개, 기본 준비물 8개(모두 15개)가 담깁니다.
      </p>
    </form>
  );
}
