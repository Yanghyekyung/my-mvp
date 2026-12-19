// 시안 A: 항목마다 카드 한 장. 한 장 안에 "핵심 문구 → 본문 → 출처·배지"가 모두 펼쳐져 있다.
// 확인용 예시 데이터이며 저장하지 않는다. 디자인이 정해지면 지운다.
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
import { card, primaryButton, secondaryButton, sub, title } from "../_mock/tokens";
import { Badge, Frame, SourceLine, TextLink } from "../_mock/ui";

function InfoCard({ item }: { item: Info }) {
  return (
    <article className="flex flex-col" style={{ ...card, gap: 8 }}>
      <div className="flex items-center" style={{ gap: 8 }}>
        <CheckBox itemKey={item.key} label={item.name} className="-m-3" />
        <h3 className="text-base" style={{ fontWeight: 600 }}>
          {item.name}
        </h3>
      </div>
      <p style={title}>{item.headline}</p>
      <p className="text-base">{item.body}</p>
      {item.link && <TextLink href={item.link.href}>{item.link.label}</TextLink>}
      <div className="flex flex-wrap items-center" style={{ gap: 8 }}>
        {item.badge && <Badge>{item.badge}</Badge>}
        <SourceLine source={item.source} checkedOn={item.checkedOn} />
      </div>
    </article>
  );
}

function Section({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
      <h2 style={title}>{name}</h2>
      {children}
    </section>
  );
}

export default function DraftA() {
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
            <button type="button" style={secondaryButton}>
              날짜 고치기
            </button>
          </div>
          <div className="flex flex-col" style={{ gap: 8, marginTop: "var(--gap)" }}>
            <Count />
            <ProgressBar />
          </div>
        </header>

        <Section name="먼저 확인할 것">
          {CHECK_FIRST.map((item) => (
            <InfoCard key={item.key} item={item} />
          ))}
        </Section>

        <Section name="나라별 준비물">
          {COUNTRY_ITEMS.map((item) => (
            <InfoCard key={item.key} item={item} />
          ))}
        </Section>

        <Section name="기본 준비물">
          <div className="flex flex-col" style={card}>
            {PACKING.map((item, index) => (
              <div
                key={item.key}
                className="flex items-center"
                style={{
                  gap: 8,
                  padding: "8px 0",
                  borderTop: index === 0 ? "none" : "1px solid var(--line)",
                }}
              >
                <CheckBox itemKey={item.key} label={item.label} className="-m-3" />
                <span className="text-base">{item.label}</span>
              </div>
            ))}
          </div>
        </Section>

        <Link href="/trips" className="text-center" style={primaryButton}>
          확인
        </Link>
      </Checklist>
    </Frame>
  );
}
