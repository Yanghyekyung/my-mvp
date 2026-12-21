import { isStale, todayInKorea } from "@/lib/trip";
import { ItemCheckBox } from "./Checks";
import SourceLink from "./SourceLink";
import { bold, card, errorText, heading, sub } from "@/app/_ui/tokens";
import { Frame } from "@/app/_ui/Frame";
import { Icon, type IconName } from "@/app/_ui/Icon";

export { Frame };

// 배지(라벨): 옅은 주색 바탕 + 진한 글자, 선 없음. 색이 아니라 글자로 구분한다.
export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        background: "var(--primary-soft)",
        color: "var(--primary-strong)",
        fontSize: 13,
        fontWeight: 600,
        lineHeight: 1.23,
        borderRadius: 9999,
        padding: "4px 10px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

type Entry = {
  checkedAt: string;
  maxAgeDays: number;
  // 공식 출처가 없거나 값이 갈리면 "기준이 불명확함"을 붙인다.
  unclear: boolean;
};

// 기존 SourceNote와 같은 규칙: 하나라도 불명확하면 "기준이 불명확함",
// 하나라도 오래됐으면 "확인한 지 오래됨". 문제가 없으면 아무 배지도 붙이지 않는다
// ("확인됨" 라벨은 2026-12-19에 뺐다. 이상이 있는 것만 알린다).
export function badgesFor(entries: Entry[]) {
  const badges: string[] = [];
  const unclear = entries.some((e) => e.unclear);
  const stale = entries.some((e) => isStale(e.checkedAt, e.maxAgeDays));
  if (unclear) badges.push("기준이 불명확함");
  if (stale) badges.push("확인한 지 오래됨");
  return badges;
}

// 출처 · 확인 기준일 · 출처 링크 (서브텍스트)
export function SourceLine({
  name,
  official = true,
  checkedAt,
  sourceUrl,
  logAs,
}: {
  name?: string;
  official?: boolean;
  checkedAt: string;
  sourceUrl: string;
  // 주면 출처를 누른 것을 이 항목 이름으로 남긴다 (slices.md S9).
  logAs?: "risk" | "entry" | "arrival_card";
}) {
  return (
    <p className="text-sm" style={sub}>
      {name && (
        <>
          {name}
          {!official && " (공식 출처 아님)"}
          {" · "}
        </>
      )}
      확인 기준일 {todayInKorea(new Date(checkedAt))}
      {" · "}
      {logAs ? (
        <SourceLink href={sourceUrl} itemKey={logAs} />
      ) : (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          출처
        </a>
      )}
    </p>
  );
}

// 섹션 제목 + 카드 1장. 줄은 InfoRow·PackingRow가 1px 선으로 나눈다.
export function Group({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col" style={{ gap: "var(--gap)" }}>
      <h2 style={heading}>{name}</h2>
      <div
        className="flex flex-col"
        style={{ ...card, paddingTop: 8, paddingBottom: 8 }}
      >
        {children}
      </div>
    </section>
  );
}

const rowLine = {
  borderColor: "var(--hairline)",
} as const;

// 화면 위쪽에 두는 정보 묶음 1개 (체크 칸 없는 InfoRow를 담는다).
// 2026-12-21에 메이커가 "여행경보, 날씨는 카드에 넣지 말고"라고 해서 테두리·바탕 없이 그대로 둔다.
export function TopCard({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col">{children}</div>;
}

// 불러오는 중 / 못 읽음 같은, 체크 칸이 없는 한 줄
export function RowText({
  children,
  alert = false,
}: {
  children: React.ReactNode;
  alert?: boolean;
}) {
  return (
    <p
      role={alert ? "alert" : undefined}
      className="text-base not-first:border-t"
      style={{ ...rowLine, padding: "var(--gap) 0" }}
    >
      {children}
    </p>
  );
}

// 카드 안에서 한 줄을 불러오는 동안. 화면 전체의 Loading과 같은 모양(서브텍스트 색)이다.
export function RowLoading({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="status"
      className="text-base not-first:border-t"
      style={{ ...rowLine, ...sub, padding: "var(--gap) 0" }}
    >
      {children}
    </p>
  );
}

// 정보 한 줄: 체크 칸 · 항목 이름 · 핵심 문구 · 배지. 본문이 있으면 눌러서 펼친다.
// 체크 칸을 눌러도 펼쳐지거나 접히지 않는다 (summary 안의 button이라서).
export function InfoRow({
  itemKey,
  name,
  headline,
  headlineAlert = false,
  nameAddon,
  nameIcon,
  notice,
  badges = [],
  children,
}: {
  // 없으면 체크 칸 없이 정보만 보여 준다 (위험지역·날씨)
  itemKey?: string;
  name: string;
  headline?: React.ReactNode;
  headlineAlert?: boolean;
  // 이름 오른쪽에 붙는 작은 버튼 (예: 인포 아이콘)
  nameAddon?: React.ReactNode;
  // 이름 왼쪽에 붙는 아이콘 (여행경보·날씨, 2026-12-21 메이커)
  nameIcon?: IconName;
  // 접혀 있어도 보여야 하는 경고 (예: 체류 일수 초과)
  notice?: React.ReactNode;
  badges?: string[];
  children?: React.ReactNode;
}) {
  const summary = (
    <>
      {itemKey && (
        <ItemCheckBox itemKey={itemKey} label={name} className="-m-3" />
      )}
      <div className="flex flex-1 flex-col" style={{ gap: 8 }}>
        <span className="flex items-center" style={{ gap: 8 }}>
          {nameIcon && <Icon name={nameIcon} />}
          {/* 체크 칸이 없는 위쪽 정보(여행경보·날씨)는 "나라별 준비물" 같은 섹션 제목과 같은 크기(20px 600)다 (2026-12-21, 메이커) */}
          <span
            className={itemKey ? "text-base" : undefined}
            style={itemKey ? bold : heading}
          >
            {name}
          </span>
          {nameAddon}
        </span>
        {notice && (
          <span role="alert" className="text-base" style={{ ...bold, ...errorText }}>
            {notice}
          </span>
        )}
        {headline && (
          <span
            role={headlineAlert ? "alert" : undefined}
            className="text-base"
            style={headlineAlert ? errorText : undefined}
          >
            {headline}
          </span>
        )}
        {(badges.length > 0 || children) && (
          <span className="flex flex-wrap items-center" style={{ gap: 8 }}>
            {badges.map((badge) => (
              <Badge key={badge}>{badge}</Badge>
            ))}
            {children && (
              <span className="text-sm underline" style={sub}>
                <span className="group-open:hidden">자세히 보기</span>
                <span className="hidden group-open:inline">접기</span>
              </span>
            )}
          </span>
        )}
      </div>
    </>
  );

  if (!children)
    return (
      <div
        className="flex items-start not-first:border-t"
        style={{ ...rowLine, gap: 8, padding: "var(--gap) 0" }}
      >
        {summary}
      </div>
    );

  return (
    <details className="group not-first:border-t" style={rowLine}>
      <summary
        className="flex cursor-pointer list-none items-start [&::-webkit-details-marker]:hidden"
        style={{ gap: 8, padding: "var(--gap) 0" }}
      >
        {summary}
      </summary>
      {/* 펼친 내용: 체크 칸(24px) + 간격(8px)만큼 들여 글자 줄에 맞춘다 */}
      <div
        className="flex flex-col"
        style={{ gap: 8, padding: `0 0 var(--gap) ${itemKey ? 32 : 0}px` }}
      >
        {children}
      </div>
    </details>
  );
}

// 기본 준비물: 체크 칸 + 이름. 덧붙일 말이 있으면 이름 아래에 서브텍스트로 보여 준다.
export function PackingRow({
  itemKey,
  label,
  children,
}: {
  itemKey: string;
  label: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`flex not-first:border-t ${children ? "items-start" : "items-center"}`}
      style={{ ...rowLine, gap: 8, padding: children ? "var(--gap) 0" : "8px 0" }}
    >
      <ItemCheckBox itemKey={itemKey} label={label} className="-m-3" />
      <div className="flex flex-1 flex-col" style={{ gap: 8 }}>
        <span className="text-base">{label}</span>
        {children}
      </div>
    </div>
  );
}
