"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import {
  card,
  disabledButton,
  errorText,
  primaryButton,
  secondaryButton,
} from "@/app/_ui/tokens";
import { createTrip } from "@/app/actions";
import { LoginButton } from "@/app/login/LoginButton";
import { checkDates, todayInKorea } from "@/lib/trip";
import { PENDING_TRIP_COOKIE, pendingTripCookie } from "@/lib/pendingTrip";
import { DateRangePicker } from "@/app/_ui/DateRangePicker";
import { PlacePicker } from "@/app/_ui/PlacePicker";

// 입력 칸 (Airbnb text-input): 흰 바탕, 1px --hairline 선, 모서리 8px, 높이 56px.
// 포커스는 선이 2px --ink로 굵어진다. 비활성 칸은 --surface-soft 바탕.
const field =
  "w-full rounded-[var(--radius-input)] border border-[color:var(--hairline)] bg-white px-3 py-3.5 text-base text-[color:var(--ink)] outline-none focus:border-[color:var(--ink)] focus:outline-2 focus:-outline-offset-1 focus:outline-[color:var(--ink)] disabled:bg-[color:var(--surface-soft)] disabled:text-[color:var(--muted-soft)]";
const fieldStyle = { minHeight: 56 } as const;

export default function TripForm({
  countries,
  signedIn,
}: {
  signedIn: boolean;
  countries: {
    code: string;
    name_ko: string;
    cities: { id: number; name_ko: string }[];
  }[];
}) {
  const [countryCode, setCountryCode] = useState("");
  const [cityId, setCityId] = useState("");
  const [departOn, setDepartOn] = useState("");
  const [returnOn, setReturnOn] = useState("");
  const [state, formAction, pending] = useActionState(createTrip, {
    error: null,
  });
  // 로그인하지 않은 사람이 "만들기"를 누르면 고른 값을 쿠키에 적어 두고 로그인을 안내한다.
  // 로그인하면 /trips/resume이 그 값으로 만든다. 안내 창을 닫으면 이 화면에 머문다 (2026-12-21).
  const loginDialog = useRef<HTMLDialogElement>(null);
  const [guestError, setGuestError] = useState<string | null>(null);

  function askLogin(formData: FormData) {
    const dateError = checkDates(
      String(formData.get("depart_on") ?? ""),
      String(formData.get("return_on") ?? ""),
      todayInKorea(),
    );
    setGuestError(dateError);
    if (dateError) return;
    document.cookie = pendingTripCookie({
      countryCode: String(formData.get("country_code") ?? ""),
      cityId: String(formData.get("city_id") ?? ""),
      departOn: String(formData.get("depart_on") ?? ""),
      returnOn: String(formData.get("return_on") ?? ""),
    });
    loginDialog.current?.showModal();
  }

  function closeLoginDialog() {
    // 로그인하지 않기로 했으면 적어 둔 값도 지운다.
    document.cookie = `${PENDING_TRIP_COOKIE}=; path=/; max-age=0`;
    loginDialog.current?.close();
  }

  return (
    <form
      action={formAction}
      // action만 쓰면 저장 뒤 입력값이 지워진다. 오류가 나도 값을 남긴다.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        // 여행지는 칸이 button이라 브라우저가 비었는지 알려 주지 않는다. 직접 확인한다.
        if (!countryCode) return setGuestError("여행지를 선택해 주세요.");
        if (!signedIn) return askLogin(formData);
        setGuestError(null);
        startTransition(() => formAction(formData));
      }}
      className="flex flex-col"
      // 여행지·여행기간·확인을 카드 한 장에 담고 그림자를 준다 (2026-12-21, 메이커)
      style={{ ...card, boxShadow: "var(--shadow)", gap: "var(--gap)" }}
    >
      <PlacePicker
        label="여행지"
        countries={countries}
        countryCode={countryCode}
        cityId={cityId}
        onChange={(code, city) => {
          setCountryCode(code);
          setCityId(city);
        }}
        fieldClass={field}
        fieldStyle={fieldStyle}
      />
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
      {(guestError ?? state.error) && (
        <p role="alert" className="text-base" style={errorText}>
          {guestError ?? state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        // 만들기 화면의 "확인"은 검정 바탕 + 흰 글자다 (2026-12-21, 메이커). 누르면 조금 옅어진다.
        className={pending ? "" : "active:opacity-80"}
        style={
          pending
            ? disabledButton
            : { ...primaryButton, background: "var(--ink)", color: "#FFFFFF" }
        }
      >
        {pending ? "저장 중…" : "확인"}
      </button>

      {/* 로그인 안내: 로그인하면 방금 고른 값으로 바로 만들고, 닫으면 이 화면에 머문다 */}
      <dialog
        ref={loginDialog}
        className="m-auto"
        style={{
          ...card,
          color: "var(--ink)",
          width: "calc(100% - var(--pad) * 2)",
          maxWidth: 360,
        }}
        onClose={() => {
          document.cookie = `${PENDING_TRIP_COOKIE}=; path=/; max-age=0`;
        }}
      >
        <div className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <div className="flex flex-col" style={{ gap: 8 }}>
            <p className="text-base" style={{ fontWeight: 600 }}>
              여행 준비물, 빠짐없이 챙겨요
            </p>
            <p className="text-base">
              로그인하면 맞춤 준비물 리스트를 바로 만들고, 여행 전까지 필요한 준비물을 하나씩 체크할 수 있어요.
            </p>
          </div>
          <LoginButton failed={false} />
          <button type="button" style={secondaryButton} onClick={closeLoginDialog}>
            닫기
          </button>
        </div>
      </dialog>
    </form>
  );
}
