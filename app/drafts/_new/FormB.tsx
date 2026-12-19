"use client";

// 시안 B: 3단계. 한 화면에 한 가지만 묻고, 마지막에 확인하고 만든다.
import { useState } from "react";
import { card, primaryButton, sub } from "../_mock/tokens";
import { COUNTRIES, Dates, dateError, disabledButton, Picks, stay } from "./shared";

const STEPS = ["어디로", "언제", "확인"];

export default function FormB() {
  const [step, setStep] = useState(0);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [depart, setDepart] = useState("");
  const [ret, setRet] = useState("");
  const days = stay(depart, ret);
  const error = dateError(depart, ret);
  const ok = [Boolean(country && city), Boolean(days), true][step];
  const countryName = COUNTRIES.find((c) => c.code === country)?.name;

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col"
      style={{ gap: "var(--section)" }}
    >
      {/* 진행: 숫자 + 진행 막대 (design.md "진행 막대") */}
      <div className="flex flex-col" style={{ gap: 8 }}>
        <p className="text-base">
          {step + 1} / {STEPS.length} · {STEPS[step]}
        </p>
        <div style={{ background: "var(--track)", height: 8, borderRadius: 4, overflow: "hidden" }}>
          <div
            style={{
              background: "var(--ink)",
              height: "100%",
              width: `${((step + 1) / STEPS.length) * 100}%`,
              borderRadius: 4,
            }}
          />
        </div>
      </div>

      <div className="flex flex-col" style={{ gap: "var(--gap)" }}>
        {step === 0 && (
          <>
            <h2 style={{ fontSize: "var(--title)", fontWeight: 600 }}>어디로 가세요?</h2>
            <Picks country={country} setCountry={setCountry} city={city} setCity={setCity} />
          </>
        )}
        {step === 1 && (
          <>
            <h2 style={{ fontSize: "var(--title)", fontWeight: 600 }}>언제 가세요?</h2>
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
          </>
        )}
        {step === 2 && (
          <>
            <h2 style={{ fontSize: "var(--title)", fontWeight: 600 }}>이대로 만들까요?</h2>
            <div className="flex flex-col" style={{ ...card, gap: "var(--gap)" }}>
              <div className="flex flex-col" style={{ gap: 8 }}>
                <span className="text-sm" style={sub}>
                  목적지
                </span>
                <span className="text-base" style={{ fontWeight: 600 }}>
                  {countryName} · {city}
                </span>
              </div>
              <div className="flex flex-col" style={{ gap: 8 }}>
                <span className="text-sm" style={sub}>
                  날짜
                </span>
                <span className="text-base" style={{ fontWeight: 600 }}>
                  {depart} ~ {ret} · 체류 {days}일
                </span>
              </div>
              <p className="text-sm" style={sub}>
                한국 일반여권·관광 목적 전용 · 확인할 것 4개, 나라별 준비물 3개, 기본 준비물 8개가 담깁니다.
              </p>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col" style={{ gap: "var(--gap)" }}>
        {step < 2 ? (
          <button type="button" disabled={!ok} onClick={() => setStep(step + 1)} style={ok ? primaryButton : disabledButton}>
            다음
          </button>
        ) : (
          <button type="submit" style={primaryButton}>
            체크리스트 만들기
          </button>
        )}
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="self-center underline"
            style={{ fontSize: 16, fontWeight: 600 }}
          >
            이전
          </button>
        )}
      </div>
    </form>
  );
}
