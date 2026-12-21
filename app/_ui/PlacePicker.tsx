"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/app/_ui/Icon";
import { sub } from "@/app/_ui/tokens";

// 여행지 고르기: 칸 하나("일본 · 도쿄")를 누르면 화면 가운데에 창이 뜨고 뒤는 --scrim.
// 창은 왼쪽에 나라, 오른쪽에 그 나라의 지역이 나란히 나온다. 지역을 고르면 창이 닫히고 칸에 값이 들어간다.
// 지역이 없거나 하나뿐인 나라는 나라를 누르는 것만으로 끝난다.
// 칸(button) + 보내는 값 둘(hidden input) + 창(dialog)으로 이루어진다. (2026-12-21, 나라·지역 칸 둘을 하나로 묶었다)
export type PlaceCountry = {
  code: string;
  name_ko: string;
  cities: { id: number; name_ko: string }[];
};

export function PlacePicker({
  label,
  countries,
  countryCode,
  cityId,
  onChange,
  fieldClass,
  fieldStyle,
}: {
  label: string;
  countries: PlaceCountry[];
  countryCode: string;
  cityId: string;
  onChange: (countryCode: string, cityId: string) => void;
  fieldClass: string;
  fieldStyle: React.CSSProperties;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  // 창 안에서 누른 나라. 지역까지 골라야 칸에 들어간다.
  const [draft, setDraft] = useState(countryCode);
  const [opened, setOpened] = useState(0);

  const country = countries.find((item) => item.code === countryCode);
  const city = country?.cities.find((item) => String(item.id) === cityId);
  const draftCountry = countries.find((item) => item.code === draft);
  const text = country
    ? city
      ? `${country.name_ko} · ${city.name_ko}`
      : country.name_ko
    : "";

  function open() {
    setDraft(countryCode);
    setOpened((count) => count + 1);
    dialog.current?.showModal();
  }

  // 창이 열리면 고른 나라·지역이 보이는 자리까지 목록을 내려 둔다.
  useEffect(() => {
    if (!opened) return;
    dialog.current
      ?.querySelectorAll<HTMLElement>("[data-list]")
      .forEach((list) => {
        const picked = list.querySelector<HTMLElement>("[aria-pressed='true']");
        list.scrollTop = picked
          ? Math.max(0, picked.offsetTop - list.clientHeight / 2)
          : 0;
      });
  }, [opened]);

  function pickCountry(code: string) {
    const cities = countries.find((item) => item.code === code)?.cities ?? [];
    if (cities.length <= 1) {
      onChange(code, cities[0] ? String(cities[0].id) : "");
      dialog.current?.close();
      return;
    }
    setDraft(code);
  }

  function pickCity(id: number) {
    onChange(draft, String(id));
    dialog.current?.close();
  }

  return (
    <div className="flex flex-col" style={{ gap: 8 }}>
      <label
        htmlFor={id}
        className="text-sm"
        style={{ fontWeight: 500, color: "var(--muted)" }}
      >
        {label}
      </label>
      <input type="hidden" name="country_code" value={countryCode} />
      <input type="hidden" name="city_id" value={cityId} />
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        className={`${fieldClass} relative flex items-center text-left`}
        style={fieldStyle}
        onClick={open}
      >
        <span style={{ color: text ? "var(--ink)" : "var(--muted)" }}>
          {text || "어느 나라로 떠나세요?"}
        </span>
        <span
          className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2"
          style={{ color: "var(--ink)" }}
        >
          <Icon name="expand_more" />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={`${label} 고르기`}
        className="m-auto"
        style={{
          background: "var(--card)",
          border: "1px solid var(--hairline)",
          borderRadius: "var(--radius-card)",
          boxShadow: "var(--shadow)",
          color: "var(--ink)",
          padding: 0,
          width: "min(440px, calc(100% - var(--pad) * 2))",
        }}
        // 창 바깥(어두운 바탕)을 누르면 닫는다.
        onClick={(event) =>
          event.target === event.currentTarget && dialog.current?.close()
        }
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: "1fr 1fr",
            columnGap: "var(--gap)",
            padding: "var(--pad)",
          }}
        >
          <p className="text-sm" style={{ ...sub, fontWeight: 500, paddingBottom: 8 }}>
            나라
          </p>
          <p className="text-sm" style={{ ...sub, fontWeight: 500, paddingBottom: 8 }}>
            지역
          </p>
          <List label="나라">
            {countries.map((item) => (
              <Item
                key={item.code}
                // 지금 훑어보는 나라는 옅게, 칸에 들어간 지역은 진하게 표시한다.
                selected={item.code === draft}
                strong={false}
                onClick={() => pickCountry(item.code)}
              >
                {item.name_ko}
              </Item>
            ))}
          </List>
          <List label="지역" divider>
            {draftCountry ? (
              draftCountry.cities.map((item) => (
                <Item
                  key={item.id}
                  selected={
                    draftCountry.code === countryCode && String(item.id) === cityId
                  }
                  strong
                  onClick={() => pickCity(item.id)}
                >
                  {item.name_ko}
                </Item>
              ))
            ) : (
              <p className="text-base" style={{ ...sub, padding: "12px 0 12px 12px" }}>
                나라를 먼저 선택해 주세요.
              </p>
            )}
          </List>
        </div>
      </dialog>
    </div>
  );
}

function List({
  label,
  divider = false,
  children,
}: {
  label: string;
  divider?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      data-list
      role="group"
      aria-label={label}
      className="flex flex-col"
      style={{
        position: "relative",
        gap: 2,
        maxHeight: "min(50vh, 360px)",
        overflowY: "auto",
        borderLeft: divider ? "1px solid var(--hairline)" : undefined,
        paddingLeft: divider ? 8 : undefined,
        marginLeft: divider ? -8 : undefined,
      }}
    >
      {children}
    </div>
  );
}

function Item({
  selected,
  strong,
  onClick,
  children,
}: {
  selected: boolean;
  strong: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="w-full text-left"
      style={{
        minHeight: 48,
        padding: "12px",
        borderRadius: "var(--radius-input)",
        fontSize: 16,
        lineHeight: 1.5,
        fontWeight: selected ? 600 : 400,
        background: selected
          ? strong
            ? "var(--ink)"
            : "var(--surface-strong)"
          : "transparent",
        color: selected && strong ? "#FFFFFF" : "var(--ink)",
      }}
    >
      {children}
    </button>
  );
}
