import Link from "next/link";
import { Frame } from "@/app/_ui/Frame";
import {
  heading,
  primaryButton,
  primaryButtonClass,
  title,
} from "@/app/_ui/tokens";
import Phone from "./Phone";
import { MockAlerts, MockCreate, MockCustom } from "./mock";

// 처음 들어오는 사람을 위한 랜딩(로그아웃 상태의 `/`). docs/design.md "랜딩" 참고.
// 구성: 첫 화면(이름) → 핵심 기능 3개 → 맨 아래 시작하기. (2026-12-21 메이커가 설명 문구와 위쪽 시작하기를 뺐다)
// 기능 순서는 docs/slices.md·04_prd.md의 핵심 흐름 1(준비물 리스트를 연다) → 2(체크한다)를 따른다.

const features = [
  {
    // 흐름 1 · S2: 나라·지역·날짜를 정해 준비물 리스트를 연다
    title: "여행지에 맞는 준비물 리스트를 작성해 드려요",
    lines: [
      "여행지와 여행기간을 고르고 여행 준비물 작성하기를 누르세요.",
      "여행경보·날씨·입국 절차·준비물이 담긴 리스트가 바로 열려요.",
    ],
    mock: <MockCreate />,
  },
  {
    // 흐름 1 · S3~S8: 여행경보와 날씨 (2026-12-21 메이커가 제목과 목업을 이것으로 바꿨다)
    title: "내가 여행할 지역이 위험 지역인지, 현재 날씨는 어떤지 확인할 수 있어요",
    lines: [
      "안전한 여행을 위해 외교부 여행경보를 보여 줘요.",
      "날씨는 지난 5년 평균과 예보를 함께 보여 줘요.",
    ],
    mock: <MockAlerts />,
  },
  {
    // S15: 직접 추가·삭제 (2026-12-21 메이커가 목업을 체크 장면에서 추가·삭제 장면으로 바꿨다)
    title: "여행을 위한 준비물을 하나씩 체크해 보세요",
    lines: [
      "여행 지역별 준비물 리스트뿐 아니라 내가 챙겨야 할 준비물을 자유롭게 추가하고 삭제할 수 있어요.",
    ],
    mock: <MockCustom />,
  },
];

// 시작하기 → 만들기 화면(/trips/new). 로그인은 거기서 "만들기"를 누를 때 안내한다 (2026-12-21).
// 가입 폼·이메일 입력은 두지 않는다.
function StartButton() {
  return (
    <Link
      href="/trips/new"
      className={`flex w-full items-center justify-center text-center ${primaryButtonClass}`}
      style={primaryButton}
    >
      시작하기
    </Link>
  );
}

export default function Landing() {
  return (
    <Frame width={1080}>
      <header
        // 글은 가운데 정렬이고 폭이 600px 이하일 때만 왼쪽 정렬이다 (2026-12-21, 메이커: "600이하만 좌측정렬해라")
        className="flex flex-col text-left [word-break:keep-all] min-[601px]:mx-auto min-[601px]:text-center"
        style={{ gap: "var(--gap)", maxWidth: 640 }}
      >
        <h1 style={title}>여행 전 준비물 기록하기</h1>
      </header>

      {features.map((feature, index) => (
        <section
          key={feature.title}
          aria-labelledby={`feature-${index}`}
          className="grid items-center md:grid-cols-2"
          style={{ gap: "var(--gap)" }}
        >
          <div
            className="flex flex-col text-left [word-break:keep-all] min-[601px]:mx-auto min-[601px]:text-center"
            style={{ gap: 8, maxWidth: 460 }}
          >
            <h2 id={`feature-${index}`} style={heading}>
              {feature.title}
            </h2>
            <p className="text-base">
              {feature.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
          <div className="flex justify-center" style={{ marginTop: 8 }}>
            <Phone>{feature.mock}</Phone>
          </div>
        </section>
      ))}

      {/* 시작하기는 화면 맨 아래에 폭 가득 고정한다 (2026-12-21, 메이커: "시작하기 버튼 cta 풀 하단고정").
          고정 막대가 마지막 내용을 가리지 않게 같은 높이의 빈 칸을 둔다. */}
      <div aria-hidden style={{ height: 48 }} />
      <div
        className="fixed inset-x-0 bottom-0 z-10"
        style={{
          background: "var(--bg)",
          borderTop: "1px solid var(--hairline)",
          padding: "16px var(--pad) max(16px, env(safe-area-inset-bottom))",
        }}
      >
        <StartButton />
      </div>
    </Frame>
  );
}
