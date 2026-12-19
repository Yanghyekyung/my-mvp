// 시안 B: 15개를 한눈에 보는 목록. 항목은 한 줄 요약이고, 눌러서 본문·출처를 펼친다.
// 진행 숫자와 막대는 위에 붙어 따라온다. 확인용 예시 데이터이며 저장하지 않는다.
import Link from "next/link";
import {
  CHECK_FIRST,
  COUNTRY_ITEMS,
  INITIAL_CHECKED,
  PACKING,
  TRIP,
  type Info,
} from "../_mock/data";
import { CheckBox, Checklist, Count, ProgressBar } from "../_mock/state";
import { card, primaryButton, sub, title } from "../_mock/tokens";
import { Badge, Frame, SourceLine, TextLink } from "../_mock/ui";

const rowLine = (index: number) => ({
  borderTop: index === 0 ? "none" : "1px solid var(--line)",
});

function InfoRow({ item, index }: { item: Info; index: number }) {
  return (
    <details className="group" style={rowLine(index)}>
      <summary
        className="flex cursor-pointer list-none items-start [&::-webkit-details-marker]:hidden"
        style={{ gap: 8, padding: "var(--gap) 0" }}
      >
        <CheckBox itemKey={item.key} label={item.name} className="-m-3" />
        <div className="flex flex-1 flex-col" style={{ gap: 8 }}>
          <span className="text-base" style={{ fontWeight: 600 }}>
            {item.name}
          </span>
          <span className="text-base">{item.headline}</span>
          <span className="flex flex-wrap items-center" style={{ gap: 8 }}>
            {item.badge && <Badge>{item.badge}</Badge>}
            <span className="text-sm underline" style={sub}>
              <span className="group-open:hidden">자세히 보기</span>
              <span className="hidden group-open:inline">접기</span>
            </span>
          </span>
        </div>
      </summary>
      {/* 펼친 내용: 체크 칸(24px) + 간격(8px)만큼 들여 글자 줄에 맞춘다 */}
      <div
        className="flex flex-col"
        style={{ gap: 8, padding: "0 0 var(--gap) 32px" }}
      >
        <p className="text-base">{item.body}</p>
        {item.link && <TextLink href={item.link.href}>{item.link.label}</TextLink>}
        <SourceLine source={item.source} checkedOn={item.checkedOn} />
      </div>
    </details>
  );
}

function Group({
  name,
  items,
}: {
  name: string;
  items: Info[];
}) {
  return (
    <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
      <h2 style={title}>{name}</h2>
      <div className="flex flex-col" style={{ ...card, paddingTop: 8, paddingBottom: 8 }}>
        {items.map((item, index) => (
          <InfoRow key={item.key} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

export default function DraftB() {
  return (
    <Frame>
      <Checklist initial={INITIAL_CHECKED}>
        <header className="flex flex-col" style={{ gap: 8 }}>
          <h1 style={title}>
            {TRIP.country} · {TRIP.city}
          </h1>
          <p className="text-base">
            {TRIP.departOn} ~ {TRIP.returnOn} · 체류 {TRIP.stay}일
          </p>
          <p className="text-sm" style={sub}>
            실제 도착·출국일과 하루 정도 다를 수 있음
          </p>
          <div style={{ marginTop: "var(--gap)" }}>
            <button type="button" className="underline" style={{ fontSize: 16, fontWeight: 600 }}>
              날짜 고치기
            </button>
          </div>
        </header>

        {/* 스크롤해도 위에 붙어 있어, 어디를 보고 있든 남은 개수가 보인다 */}
        <div
          className="flex flex-col"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 1,
            gap: 8,
            background: "var(--bg)",
            margin: "calc(var(--gap) * -1) calc(var(--pad) * -1)",
            padding: "var(--gap) var(--pad)",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <Count />
          <ProgressBar />
        </div>

        <Group name="먼저 확인할 것" items={CHECK_FIRST} />
        <Group name="나라별 준비물" items={COUNTRY_ITEMS} />

        <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
          <h2 style={title}>기본 준비물</h2>
          <div className="flex flex-col" style={{ ...card, paddingTop: 8, paddingBottom: 8 }}>
            {PACKING.map((item, index) => (
              <div
                key={item.key}
                className="flex items-center"
                style={{ gap: 8, padding: "8px 0", ...rowLine(index) }}
              >
                <CheckBox itemKey={item.key} label={item.label} className="-m-3" />
                <span className="text-base">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <Link href="/trips" className="text-center" style={primaryButton}>
          확인
        </Link>
      </Checklist>
    </Frame>
  );
}
