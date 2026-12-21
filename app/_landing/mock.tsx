import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/app/_ui/Icon";
import { bold, card, heading, sub, title } from "@/app/_ui/tokens";
import { press, STEP, tap, track } from "./anim";

// 랜딩의 아이폰 목업 안에 들어가는 "실제 화면"의 축소 그림 3개.
// 앱의 화면(/trips/new, /trips/[id], /trips)과 같은 토큰·치수로 다시 그렸고, 데이터는 예시다.
// 그림이라 제목 태그(h1·h2)는 쓰지 않는다: 랜딩의 h1은 첫 화면에 하나만 둔다.
// 각 요소의 기본 모양은 "결과 화면"이다: 움직임 줄이기 설정이면 움직임이 꺼지고 그 모양 한 장만 보인다.

const ink16 = "rgba(34,34,34,0.16)"; // --ink 16% (체크 칸 누르는 중 후광과 같은 값)
const bodyText = { fontSize: 16, lineHeight: 1.5 } as const;
const smallText = { fontSize: 14, lineHeight: 1.43 } as const;
const labelText = { ...smallText, fontWeight: 500, color: "var(--muted)" } as const;

const anim = (name: string, style?: CSSProperties) =>
  ({ className: "a", style: { animationName: name, ...style } }) as const;

// 화면 한 장(레이어): 위 64px · 좌우 24px 여백, 섹션 사이 64px (Frame과 같다)
function Layer({
  children,
  name,
  opacity,
  gap = 64,
  center = false,
}: {
  children: ReactNode;
  name?: string;
  opacity?: number;
  gap?: number;
  // true면 안의 내용을 폰 화면 높이의 가운데에 둔다 (첫 번째 목업의 작성 화면, 2026-12-21 메이커)
  center?: boolean;
}) {
  return (
    <div
      {...(name ? anim(name) : {})}
      style={{
        position: "absolute",
        inset: 0,
        background: "var(--bg)",
        padding: "64px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: center ? "center" : "flex-start",
        gap,
        fontFamily: "'Pretendard Variable', Pretendard, system-ui, sans-serif",
        color: "var(--ink)",
        overflow: "hidden",
        ...(name ? { animationName: name } : {}),
        ...(opacity === undefined ? {} : { opacity }),
      }}
    >
      {children}
    </div>
  );
}

// 손가락이 누르는 자리(--ink 16% 동그라미). 부모에 position이 있어야 한다.
function Dot({
  name,
  left,
  right,
}: {
  name: string;
  left?: number | string;
  right?: number | string;
}) {
  return (
    <span
      {...anim(name, {
        position: "absolute",
        left,
        right,
        top: "50%",
        marginTop: -20,
        width: 40,
        height: 40,
        borderRadius: "50%",
        background: ink16,
        opacity: 0,
        zIndex: 5,
      })}
    />
  );
}

function BackLink({ name }: { name: string }) {
  return (
    <span
      style={{
        display: "grid",
        gridTemplateColumns: "1fr auto 1fr",
        alignItems: "center",
      }}
    >
      <span style={{ justifySelf: "start", display: "inline-flex" }}>
        <Icon name="chevron_left" />
      </span>
      <span style={{ fontSize: 16, fontWeight: 600 }}>{name}</span>
      <span style={{ justifySelf: "end", display: "inline-flex" }}>
        <Icon name="home" />
      </span>
    </span>
  );
}

// 체크 칸: 24px, 모서리 8px. 체크 전은 2px --body 선, 체크 후는 --primary 바탕 + --ink 체크.
function Box({ checked, dot }: { checked?: string; dot?: string }) {
  return (
    <span
      style={{
        position: "relative",
        flexShrink: 0,
        width: 24,
        height: 24,
        boxSizing: "border-box",
        border: "2px solid var(--body)",
        borderRadius: 8,
      }}
    >
      {checked && (
        <span
          {...anim(checked, {
            position: "absolute",
            inset: -2,
            borderRadius: 8,
            background: "var(--primary)",
            display: "grid",
            placeItems: "center",
            opacity: 1,
          })}
        >
          <Icon name="check" size={20} />
        </span>
      )}
      {dot && <Dot name={dot} left={-8} />}
    </span>
  );
}

// 표 한 줄(카드 안): 체크 칸 · 이름 · 핵심 문구 · "자세히 보기". 눌러서 펼치는 본문을 받는다.
function Row({
  name,
  headline,
  box,
  more,
  dot,
  body,
  first,
}: {
  name: string;
  headline?: string;
  box?: ReactNode;
  more?: { show: string; hide: string };
  dot?: string;
  body?: { name: string; children: ReactNode };
  first?: boolean;
}) {
  return (
    <div
      style={{
        borderTop: first ? undefined : "1px solid var(--hairline)",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          padding: "16px 0",
          position: "relative",
        }}
      >
        {box}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          <span style={{ ...bodyText, ...bold }}>{name}</span>
          {headline && <span style={bodyText}>{headline}</span>}
          {more && (
            <span
              className="underline"
              style={{ ...smallText, ...sub, display: "grid" }}
            >
              <span {...anim(more.show, { gridArea: "1 / 1", opacity: 0 })}>
                자세히 보기
              </span>
              <span {...anim(more.hide, { gridArea: "1 / 1", opacity: 1 })}>
                접기
              </span>
            </span>
          )}
        </div>
        {dot && <Dot name={dot} left={100} />}
      </div>
      {body && (
        // 펼침: 줄 높이가 0fr → 1fr로 바뀐다 (본문의 실제 높이만큼 열린다)
        <div
          {...anim(body.name, {
            display: "grid",
            gridTemplateRows: "1fr",
          })}
        >
          <div style={{ overflow: "hidden", minHeight: 0 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                padding: "0 0 16px 32px",
              }}
            >
              {body.children}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 내 목록의 표 한 줄 (app/TripRow.tsx와 같은 모양: 왼쪽 나라 사진 + 오른쪽 글자)
function TripCard({
  place,
  date,
  done,
  photo,
}: {
  place: string;
  date: string;
  done: number;
  photo?: string;
}) {
  return (
    <div style={{ ...card, padding: 0, overflow: "hidden", display: "flex" }}>
      <div
        style={{
          flex: "0 0 96px",
          background: photo ? `url(${photo}) center / cover` : "var(--hairline-soft)",
        }}
      />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: "16px 20px",
        }}
      >
        <span style={{ ...bodyText, ...bold }}>{place}</span>
        <span style={{ ...smallText, ...sub }}>출발일 {date}</span>
        <span style={smallText}>14개 중 {done}개 준비완료</span>
        <ProgressBar width={`${(done / 14) * 100}%`} />
      </div>
    </div>
  );
}

function GroupCard({ children, name }: { children: ReactNode; name: string }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={heading}>{name}</div>
      <div style={{ ...card, padding: "8px 24px" }}>{children}</div>
    </section>
  );
}

function ProgressBar({ width, name }: { width: string; name?: string }) {
  return (
    <div
      style={{
        background: "var(--hairline-soft)",
        height: 8,
        borderRadius: 4,
        overflow: "hidden",
      }}
    >
      <div
        {...(name ? anim(name) : {})}
        style={{
          background: "var(--ink)",
          height: "100%",
          width,
          borderRadius: 4,
          ...(name ? { animationName: name } : {}),
        }}
      />
    </div>
  );
}

const T = STEP;

/* ───────── 목업 1: 나라·지역·여행기간을 고르고 준비물 리스트 만들기 ───────── */

const m1Css =
  track("m1-form", "opacity", [[0, 1], [3.1, 1], [3.4, 0], [5.3, 0], [5.6, 1]]) +
  track("m1-result", "opacity", [[0, 0], [3.1, 0], [3.4, 1], [5.3, 1], [5.6, 0]]) +
  // 값이 채워지는 순서: 여행지 0.5초에 누름 → 여행기간 1.7초 → 만들기 2.9초
  // (앱에서는 여행지를 누르면 나라·지역 창이 뜨지만, 목업은 칸이 채워지는 것만 보여 준다)
  track("m1-country", "opacity", [[0, 0], [0.65, 0], [0.65 + T, 1], [3.6, 1], [3.6 + T, 0]]) +
  track("m1-dates", "opacity", [[0, 0], [1.85, 0], [1.85 + T, 1], [3.6, 1], [3.6 + T, 0]]) +
  tap("m1-tap-country", 0.5) +
  tap("m1-tap-dates", 1.7) +
  tap("m1-tap-button", 2.9) +
  press("m1-press", 2.9);

const fieldBox: CSSProperties = {
  display: "grid",
  position: "relative",
  height: 56,
  boxSizing: "border-box",
  border: "1px solid var(--hairline)",
  borderRadius: "var(--radius-input)",
  overflow: "hidden",
  background: "var(--bg)",
};
const fieldLayer: CSSProperties = {
  gridArea: "1 / 1",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 12px",
  background: "var(--bg)",
  ...bodyText,
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={labelText}>{label}</span>
      <div style={fieldBox}>{children}</div>
    </div>
  );
}

const muteSoft = { color: "var(--muted-soft)" } as const;

export function MockCreate() {
  return (
    <>
      <style>{m1Css}</style>
      {/* 결과: 열린 준비물 리스트 (맨 아래 깔린다) */}
      <Layer opacity={1} name="m1-result">
        <ChecklistTop place="일본 · 도쿄" photo="/countries/JP.jpg" />
      </Layer>
      <Layer opacity={0} name="m1-form" center>
        <header style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={title}>여행 준비물 작성하기</div>
          <p style={bodyText}>여행지와 여행 기간을 선택하면 맞춤 준비물 리스트를 만들어 드릴게요.</p>
        </header>
        <div
          style={{
            ...card,
            boxShadow: "var(--shadow)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            marginTop: -24,
          }}
        >
          <Field label="여행지">
            <div style={{ ...fieldLayer, color: "var(--muted)" }}>
              <span>어느 나라로 떠나세요?</span>
              <Icon name="expand_more" />
            </div>
            <div {...anim("m1-country", { ...fieldLayer, opacity: 1 })}>
              <span>일본 · 도쿄</span>
              <Icon name="expand_more" />
            </div>
            <Dot name="m1-tap-country" right={24} />
          </Field>
          <Field label="여행기간">
            <div style={{ ...fieldLayer, color: "var(--muted)" }}>
              <span>여행기간을 선택해 주세요.</span>
              <Icon name="calendar_today" />
            </div>
            <div {...anim("m1-dates", { ...fieldLayer, opacity: 1 })}>
              <span>2026. 12. 24. ~ 2026. 12. 28.</span>
              <Icon name="calendar_today" />
            </div>
            <Dot name="m1-tap-dates" right={24} />
          </Field>
          <div
            {...anim("m1-press", {
              position: "relative",
              minHeight: 48,
              borderRadius: "var(--radius-button)",
              background: "var(--ink)",
              color: "#FFFFFF",
              display: "grid",
              placeItems: "center",
              fontSize: 16,
              fontWeight: 500,
            })}
          >
            확인
            <Dot name="m1-tap-button" left="55%" />
          </div>
        </div>
      </Layer>
    </>
  );
}

// 나라 사진 위에 제목·날짜·"날짜 수정"이 흰 글자로 놓인 모양 (app/trips/[id]/page.tsx와 같다)
function Hero({
  place,
  photo,
  minHeight,
  dates = true,
}: {
  place: string;
  photo: string;
  minHeight: number;
  // false면 제목만 둔다 (두 번째·세 번째 목업, 2026-12-21 메이커)
  dates?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        gap: 8,
        minHeight,
        padding: 24,
        borderRadius: "var(--radius-card)",
        color: "#fff",
        backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.65), rgba(0,0,0,0.15)), url(${photo})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div style={title}>{place}</div>
      {dates && (
        <>
          <p style={bodyText}>2026-12-24 ~ 2026-12-28 · 체류 5일</p>
          <span
            className="underline"
            style={{ ...bodyText, fontWeight: 500, alignSelf: "flex-start" }}
          >
            날짜 수정
          </span>
        </>
      )}
    </div>
  );
}

// 열린 준비물 리스트의 위쪽: 나라 사진 위 제목·날짜 · 여행경보·날씨(카드 없음) · 진행 숫자
function ChecklistTop({ place, photo }: { place: string; photo: string }) {
  return (
    <>
      <header style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <BackLink name="준비물 리스트" />
        <Hero place={place} photo={photo} minHeight={200} />
      </header>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: -24 }}>
        <TopCard
          name="여행경보"
          icon="warning"
          info
          headline="도쿄에 해당하는 경보는 목록에 없습니다"
        />
        <TopCard icon="partly_cloudy_day" name="날씨" headline="평균 최고 10.5°C · 최저 3.2°C" />
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 24 }}>
          <p style={bodyText}>14개 중 0개 준비완료</p>
          <ProgressBar width="0%" />
        </div>
      </div>
    </>
  );
}

// 카드 없이 아이콘 + 20px 제목 (app/trips/[id]/ui.tsx의 InfoRow와 같다)
function TopCard({
  name,
  headline,
  icon,
  info,
}: {
  name: string;
  headline: string;
  icon: IconName;
  info?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "16px 0" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Icon name={icon} />
        <span style={heading}>{name}</span>
        {info && (
          <span style={{ color: "var(--muted)", display: "flex" }}>
            <Icon name="info" size={20} />
          </span>
        )}
      </span>
      <span style={bodyText}>{headline}</span>
      <span className="underline" style={{ ...smallText, ...sub }}>
        자세히 보기
      </span>
    </div>
  );
}

/* ───────── 목업 2: 항목을 눌러 출처와 확인 기준일 보기 ───────── */

const m2Css =
  // 입국 사전 절차: 0.6초에 누름 → 펼침. 입국신고서: 2.7초에 누름 → 펼침. 5.3초에 모두 접힘.
  track("m2-open1", "grid-template-rows", [[0, "0fr"], [0.75, "0fr"], [0.75 + T, "1fr"], [5.3, "1fr"], [5.6, "0fr"]]) +
  track("m2-open2", "grid-template-rows", [[0, "0fr"], [2.85, "0fr"], [2.85 + T, "1fr"], [5.3, "1fr"], [5.6, "0fr"]]) +
  track("m2-show1", "opacity", [[0, 1], [0.75, 1], [0.75 + T, 0], [5.3, 0], [5.6, 1]]) +
  track("m2-hide1", "opacity", [[0, 0], [0.75, 0], [0.75 + T, 1], [5.3, 1], [5.6, 0]]) +
  track("m2-show2", "opacity", [[0, 1], [2.85, 1], [2.85 + T, 0], [5.3, 0], [5.6, 1]]) +
  track("m2-hide2", "opacity", [[0, 0], [2.85, 0], [2.85 + T, 1], [5.3, 1], [5.6, 0]]) +
  // 면세점 줄은 움직이지 않는다: "자세히 보기"가 그대로 보인다
  track("m2-show3", "opacity", [[0, 1], [5.6, 1]]) +
  track("m2-hide3", "opacity", [[0, 0], [5.6, 0]]) +
  tap("m2-tap1", 0.6) +
  tap("m2-tap2", 2.7);

const sourceLine = (name: string, date: string) => (
  <p style={{ ...smallText, ...sub }}>
    {name} · 확인 기준일 {date} · <span className="underline">출처</span>
  </p>
);

export function MockSources() {
  return (
    <>
      <style>{m2Css}</style>
      <Layer opacity={1} gap={16}>
        {/* 스크롤한 모습: 먼저 확인할 것 카드의 가운데 줄들 */}
        <GroupCard name="먼저 확인할 것">
          <Row
            first
            name="입국 사전 절차"
            headline="무비자"
            box={<Box />}
            more={{ show: "m2-show1", hide: "m2-hide1" }}
            dot="m2-tap1"
            body={{
              name: "m2-open1",
              children: (
                <>
                  <p style={bodyText}>
                    단기체재 90일 이내. 사업을 운영하거나 보수를 받는 활동은 제외
                  </p>
                  {sourceLine("주대한민국 일본국대사관", "2026-12-16")}
                </>
              ),
            }}
          />
          <Row
            name="입국신고서"
            headline="Visit Japan Web (입국심사·세관신고)"
            box={<Box />}
            more={{ show: "m2-show2", hide: "m2-hide2" }}
            dot="m2-tap2"
            body={{
              name: "m2-open2",
              children: (
                <>
                  <p style={bodyText}>
                    작성 시기: 일본 도착 전에 미리 등록 (마감 시한 안내 없음)
                  </p>
                  <span className="underline" style={{ ...bodyText, ...bold }}>
                    공식 사이트에서 작성
                  </span>
                  {sourceLine("일본 디지털청", "2026-12-16")}
                </>
              ),
            }}
          />
          <Row
            name="면세점 인도장 위치"
            headline="인천공항 터미널 1·2 기준"
            box={<Box />}
            more={{ show: "m2-show3", hide: "m2-hide3" }}
          />
        </GroupCard>
      </Layer>
    </>
  );
}

/* ───────── 목업 2: 여행경보와 날씨를 눌러 자세히 보기 ───────── */

const m4Css =
  // 여행경보: 0.6초에 누름 → 펼침. 날씨: 2.7초에 누름 → 펼침. 5.3초에 모두 접힘.
  track("m4-open1", "grid-template-rows", [[0, "0fr"], [0.75, "0fr"], [0.75 + T, "1fr"], [5.3, "1fr"], [5.6, "0fr"]]) +
  track("m4-open2", "grid-template-rows", [[0, "0fr"], [2.85, "0fr"], [2.85 + T, "1fr"], [5.3, "1fr"], [5.6, "0fr"]]) +
  track("m4-show1", "opacity", [[0, 1], [0.75, 1], [0.75 + T, 0], [5.3, 0], [5.6, 1]]) +
  track("m4-hide1", "opacity", [[0, 0], [0.75, 0], [0.75 + T, 1], [5.3, 1], [5.6, 0]]) +
  track("m4-show2", "opacity", [[0, 1], [2.85, 1], [2.85 + T, 0], [5.3, 0], [5.6, 1]]) +
  track("m4-hide2", "opacity", [[0, 0], [2.85, 0], [2.85 + T, 1], [5.3, 1], [5.6, 0]]) +
  tap("m4-tap1", 0.6) +
  tap("m4-tap2", 2.7);

// 열린 준비물 리스트의 여행경보·날씨 (카드 없이 아이콘 + 20px 제목, app/trips/[id]/RiskAlerts.tsx·Weather.tsx와 같은 모양).
// 글은 앱이 늘 보여 주는 문구만 쓴다. 단계와 기온은 예시다.
function InfoCard({
  name,
  icon,
  info,
  headline,
  more,
  dot,
  open,
  children,
}: {
  name: string;
  icon: IconName;
  info?: boolean;
  headline: string;
  more: { show: string; hide: string };
  dot: string;
  open: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: "16px 0",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name={icon} />
          <span style={heading}>{name}</span>
          {info && (
            <span style={{ color: "var(--muted)", display: "flex" }}>
              <Icon name="info" size={20} />
            </span>
          )}
        </span>
        <span style={bodyText}>{headline}</span>
        <span className="underline" style={{ ...smallText, ...sub, display: "grid" }}>
          <span {...anim(more.show, { gridArea: "1 / 1", opacity: 0 })}>자세히 보기</span>
          <span {...anim(more.hide, { gridArea: "1 / 1", opacity: 1 })}>접기</span>
        </span>
        <Dot name={dot} left={100} />
      </div>
      <div {...anim(open, { display: "grid", gridTemplateRows: "1fr" })}>
        <div style={{ overflow: "hidden", minHeight: 0 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingBottom: 16 }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MockAlerts() {
  return (
    <>
      <style>{m4Css}</style>
      <Layer opacity={1} gap={16}>
        <header style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <BackLink name="준비물 리스트" />
          <Hero place="프랑스 · 파리" photo="/countries/FR.jpg" minHeight={120} dates={false} />
        </header>
        <InfoCard
          name="여행경보"
          icon="warning"
          info
          headline="파리에 해당하는 경보는 목록에 없습니다"
          more={{ show: "m4-show1", hide: "m4-hide1" }}
          dot="m4-tap1"
          open="m4-open1"
        >
          <p style={{ ...smallText, ...sub }}>외교부에서 새로 가져옴</p>
          <p style={{ ...smallText, ...sub }}>
            확인 기준일 2026-12-21 · <span className="underline">출처</span>
          </p>
        </InfoCard>
        <InfoCard
          name="날씨"
          icon="partly_cloudy_day"
          headline="평균 최고 8.2°C · 최저 3.1°C"
          more={{ show: "m4-show2", hide: "m4-hide2" }}
          dot="m4-tap2"
          open="m4-open2"
        >
          <p style={bodyText}>파리</p>
          <p style={{ ...smallText, ...sub }}>예보가 아니라 지난 5년 평균</p>
          <p style={{ ...smallText, ...sub }}>
            출처: <span className="underline">Open-Meteo.com</span> (
            <span className="underline">CC BY 4.0</span>) · 평균은 이 서비스에서 계산
          </p>
        </InfoCard>
      </Layer>
    </>
  );
}

/* ───────── 목업 3: 직접 준비물을 추가하고 삭제하기 ───────── */

const m5Css =
  // 0.5초 "추가" 누름 → 창이 열림 → 1.45초에 "우산" 입력 → 2.3초 "추가" 누름 → 창 닫히고 줄이 생김
  // → 4.0초 ✕ 누름 → 줄이 사라짐. 5.6초에 처음으로.
  track("m5-dialog", "opacity", [[0, 0], [0.65, 0], [0.65 + T, 1], [2.55, 1], [2.55 + T, 0], [5.6, 0]]) +
  track("m5-ph", "opacity", [[0, 1], [1.45, 1], [1.45 + T, 0], [2.85, 0], [2.85 + T, 1], [5.6, 1]]) +
  track("m5-typed", "opacity", [[0, 0], [1.45, 0], [1.45 + T, 1], [2.85, 1], [2.85 + T, 0], [5.6, 0]]) +
  track("m5-row", "grid-template-rows", [[0, "0fr"], [2.55, "0fr"], [2.55 + T, "1fr"], [4.15, "1fr"], [4.15 + T, "0fr"], [5.6, "0fr"]]) +
  tap("m5-tap-add", 0.5) +
  tap("m5-tap-ok", 2.3) +
  tap("m5-tap-del", 4.0);

// 직접 추가한 줄 (app/trips/[id]/CustomItems.tsx와 같은 모양): 체크 칸 · 이름 · 수정 · 지우기
function CustomRow({ label }: { label: string }) {
  const iconButton = {
    position: "relative",
    display: "flex",
    width: 48,
    height: 48,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    color: "var(--muted)",
  } as const;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 0",
        borderTop: "1px solid var(--hairline)",
      }}
    >
      <span style={{ display: "flex", padding: 12, margin: -12 }}>
        <Box />
      </span>
      <span style={{ ...bodyText, flex: 1 }}>{label}</span>
      <span style={{ ...iconButton, marginRight: -20 }}>
        <Icon name="edit" />
      </span>
      <span style={{ ...iconButton, marginRight: -12 }}>
        <Icon name="close" />
        <Dot name="m5-tap-del" left={4} />
      </span>
    </div>
  );
}

export function MockCustom() {
  return (
    <>
      <style>{m5Css}</style>
      <Layer opacity={1} gap={16}>
        <header style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <BackLink name="준비물 리스트" />
          <Hero place="필리핀 · 세부" photo="/countries/PH.jpg" minHeight={120} dates={false} />
        </header>
        {/* "기본 준비물" 제목 + 오른쪽 "추가" 버튼 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={heading}>기본 준비물</div>
          <span
            style={{
              position: "relative",
              minHeight: 40,
              boxSizing: "border-box",
              padding: "7px 15px",
              display: "grid",
              placeItems: "center",
              borderRadius: "var(--radius-button)",
              border: "1px solid var(--ink)",
              background: "#FFFFFF",
              fontSize: 14,
              fontWeight: 500,
              lineHeight: 1.25,
            }}
          >
            추가
            <Dot name="m5-tap-add" left={11} />
          </span>
        </div>
        <div style={{ ...card, padding: "8px 24px" }}>
          <Row first name="해외 결제되는 카드" box={<Box />} />
          <Row name="현금" box={<Box />} />
          <Row name="휴대폰 충전기·보조배터리" box={<Box />} />
          {/* 직접 추가한 줄: 줄 높이가 0fr → 1fr로 열렸다가 닫힌다 */}
          <div {...anim("m5-row", { display: "grid", gridTemplateRows: "1fr" })}>
            <div style={{ overflow: "hidden", minHeight: 0 }}>
              <CustomRow label="우산" />
            </div>
          </div>
        </div>
        {/* "챙길 것 추가" 창: 뒤는 검정 50% */}
        <div
          {...anim("m5-dialog", {
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "grid",
            placeItems: "center",
            padding: "0 24px",
            opacity: 0,
          })}
        >
          <div
            style={{
              ...card,
              boxSizing: "border-box",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ ...bodyText, fontWeight: 600 }}>챙길 것 추가</span>
              <div style={{ ...fieldBox, display: "grid" }}>
                <div style={{ ...fieldLayer, ...muteSoft }}>예: 우산</div>
                <div {...anim("m5-ph", { ...fieldLayer, ...muteSoft, opacity: 1 })}>예: 우산</div>
                <div {...anim("m5-typed", { ...fieldLayer, opacity: 0 })}>우산</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <span
                style={{
                  minHeight: 48,
                  boxSizing: "border-box",
                  padding: "13px 23px",
                  borderRadius: "var(--radius-button)",
                  border: "1px solid var(--ink)",
                  background: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: 500,
                  lineHeight: 1.25,
                }}
              >
                취소
              </span>
              <span
                style={{
                  position: "relative",
                  minHeight: 48,
                  boxSizing: "border-box",
                  padding: "14px 24px",
                  borderRadius: "var(--radius-button)",
                  background: "var(--ink)",
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: 500,
                  lineHeight: 1.25,
                }}
              >
                추가
                <Dot name="m5-tap-ok" left={12} />
              </span>
            </div>
          </div>
        </div>
      </Layer>
    </>
  );
}

/* ───────── 목업 3(이전): 체크하고 확인을 누르면 내 목록에 남는다 ───────── */

export const M3_SCROLL = 330;

const m3Css =
  track("m3-check", "opacity", [[0, 1], [2.7, 1], [3.0, 0], [5.3, 0], [5.6, 1]]) +
  track("m3-list", "opacity", [[0, 0], [2.7, 0], [3.0, 1], [5.3, 1], [5.6, 0]]) +
  track("m3-scroll", "transform", [
    [0, "translateY(0)"],
    [1.9, "translateY(0)"],
    [1.9 + T, `translateY(-${M3_SCROLL}px)`],
    [3.3, `translateY(-${M3_SCROLL}px)`],
    [3.3 + T, "translateY(0)"],
    [5.6, "translateY(0)"],
  ]) +
  track("m3-box1", "opacity", [[0, 0], [0.65, 0], [0.65 + T, 1], [3.3, 1], [3.3 + T, 0], [5.6, 0]]) +
  track("m3-box2", "opacity", [[0, 0], [1.35, 0], [1.35 + T, 1], [3.3, 1], [3.3 + T, 0], [5.6, 0]]) +
  track("m3-p0", "opacity", [[0, 1], [0.65, 1], [0.65 + T, 0], [3.3, 0], [3.3 + T, 1], [5.6, 1]]) +
  track("m3-p1", "opacity", [[0, 0], [0.65, 0], [0.65 + T, 1], [1.35, 1], [1.35 + T, 0], [5.6, 0]]) +
  track("m3-p2", "opacity", [[0, 0], [1.35, 0], [1.35 + T, 1], [3.3, 1], [3.3 + T, 0], [5.6, 0]]) +
  track("m3-bar", "width", [[0, "0%"], [0.65, "0%"], [0.65 + T, "7.14%"], [1.35, "7.14%"], [1.35 + T, "14.29%"], [3.3, "14.29%"], [3.3 + T, "0%"], [5.6, "0%"]]) +
  tap("m3-tap1", 0.5) +
  tap("m3-tap2", 1.2) +
  tap("m3-tap-ok", 2.4) +
  press("m3-press", 2.4);

export function MockCheck() {
  const stack = { display: "grid" } as const;
  const cell = { gridArea: "1 / 1" } as const;
  return (
    <>
      <style>{m3Css}</style>
      {/* 결과: 내 목록 */}
      <Layer opacity={1} name="m3-list">
        <header style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <BackLink name="내 목록" />
          <div style={title}>내 준비물 리스트</div>
        </header>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: -24 }}>
          <div
            style={{
              minHeight: 48,
              borderRadius: "var(--radius-button)",
              background: "var(--ink)",
              color: "#FFFFFF",
              display: "grid",
              placeItems: "center",
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            새 준비물 리스트 만들기
          </div>
          <TripCard place="일본 · 도쿄" date="2026-12-24" done={2} photo="/countries/JP.jpg" />
          <TripCard place="베트남 · 다낭" date="2027-02-10" done={0} />
          <TripCard place="프랑스 · 파리" date="2027-04-02" done={0} photo="/countries/FR.jpg" />
        </div>
      </Layer>
      <Layer opacity={0} name="m3-check" gap={32}>
        <div {...anim("m3-scroll", { display: "flex", flexDirection: "column", gap: 32 })}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={stack}>
              <span {...anim("m3-p0", { ...cell, ...bodyText, opacity: 0 })}>14개 중 0개 준비완료</span>
              <span {...anim("m3-p1", { ...cell, ...bodyText, opacity: 0 })}>14개 중 1개 준비완료</span>
              <span {...anim("m3-p2", { ...cell, ...bodyText, opacity: 1 })}>14개 중 2개 준비완료</span>
            </span>
            <ProgressBar width="14.29%" name="m3-bar" />
          </div>
          <GroupCard name="먼저 확인할 것">
            <Row first name="여권" box={<Box checked="m3-box1" dot="m3-tap1" />} />
            <Row name="입국 사전 절차" headline="무비자" box={<Box />} more={undefined} />
            <Row
              name="입국신고서"
              headline="Visit Japan Web (입국심사·세관신고)"
              box={<Box checked="m3-box2" dot="m3-tap2" />}
            />
          </GroupCard>
          <GroupCard name="기본 준비물">
            <Row first name="해외 결제되는 카드" box={<Box />} />
            <Row name="현금" box={<Box />} />
            <Row name="휴대폰 충전기·보조배터리" box={<Box />} />
          </GroupCard>
          <div
            {...anim("m3-press", {
              position: "relative",
              marginTop: 32,
              minHeight: 48,
              borderRadius: "var(--radius-button)",
              background: "var(--ink)",
              color: "#FFFFFF",
              display: "grid",
              placeItems: "center",
              fontSize: 16,
              fontWeight: 500,
            })}
          >
            확인
            <Dot name="m3-tap-ok" left="50%" />
          </div>
        </div>
      </Layer>
    </>
  );
}
