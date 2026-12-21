import Link from "next/link";
import { Frame } from "@/app/_ui/Frame";
import {
  heading,
  primaryButton,
  primaryButtonClass,
  sub,
  title,
} from "@/app/_ui/tokens";
import Phone from "./Phone";
import { MockCheck, MockCreate, MockSources } from "./mock";

// 처음 들어오는 사람을 위한 랜딩(로그아웃 상태의 `/`). docs/design.md "랜딩" 참고.
// 구성: 첫 화면(이름·누구를 위한 건지·무슨 서비스인지·시작하기) → 핵심 기능 3개 → 시작하기 한 번 더.
// 기능 순서는 docs/slices.md·04_prd.md의 핵심 흐름 1(체크리스트를 연다) → 2(체크한다)를 따른다.

const features = [
  {
    // 흐름 1 · S2: 나라·지역·날짜를 정해 체크리스트를 연다
    who: "처음 준비하는 사람",
    title: "나라와 날짜만 정하면 체크리스트가 열려요",
    lines: [
      "나라·지역·여행기간을 고르고 만들기를 누르세요.",
      "여행경보·날씨·입국 절차·준비물이 담긴 체크리스트가 바로 열려요.",
    ],
    mock: <MockCreate />,
  },
  {
    // 흐름 1 · S3~S8: 정보마다 출처와 확인 기준일
    who: "정보가 헷갈리는 사람",
    title: "정보마다 출처와 확인 기준일을 달았어요",
    lines: [
      "입국 사전 절차나 신고서 항목을 누르면 출처 링크가 보여요.",
      "블로그마다 달랐던 정보를, 확인한 날짜와 함께 한 곳에서 봐요.",
    ],
    mock: <MockSources />,
  },
  {
    // 흐름 2 · S10·S11: 체크하고 내 목록에서 다시 연다
    who: "출발을 앞둔 사람",
    title: "챙길 때마다 체크하면 내 목록에 남아요",
    lines: [
      "신고서를 쓰고 짐을 싼 항목을 체크한 뒤 확인을 누르세요.",
      "내 목록에서 다시 열어도 체크한 그대로 이어서 볼 수 있어요.",
    ],
    mock: <MockCheck />,
  },
];

// 시작하기 → 구글 로그인(D1). 가입 폼·이메일 입력은 두지 않는다.
function StartButton() {
  return (
    <Link
      href="/login"
      className={`inline-flex w-full items-center justify-center text-center sm:w-auto ${primaryButtonClass}`}
      style={{ ...primaryButton, minWidth: 200 }}
    >
      시작하기
    </Link>
  );
}

export default function Landing() {
  return (
    <Frame width={1080}>
      <header
        className="flex flex-col [word-break:keep-all]"
        style={{ gap: "var(--gap)", maxWidth: 640 }}
      >
        <h1 style={title}>여행 전 체크리스트</h1>
        <p className="text-base">
          한국 여권으로 해외여행을 직접 준비하는 사람을 위한 서비스
        </p>
        <p style={heading}>
          목적지와 날짜만 정하면 여행경보·날씨·입국 절차·준비물이 출처와 함께 한
          체크리스트로 모여요.
        </p>
        <div className="flex flex-col items-start" style={{ gap: 8 }}>
          <StartButton />
          <p className="text-sm" style={sub}>
            구글 계정으로 로그인해요.
          </p>
        </div>
      </header>

      {features.map((feature, index) => (
        <section
          key={feature.title}
          aria-labelledby={`feature-${index}`}
          className="grid items-center md:grid-cols-2"
          style={{ gap: "var(--gap)" }}
        >
          <div
            className="flex flex-col [word-break:keep-all]"
            style={{ gap: 8, maxWidth: 460 }}
          >
            <p className="text-sm" style={{ fontWeight: 500, color: "var(--muted)" }}>
              {feature.who}
            </p>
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

      <section className="flex flex-col items-start" style={{ gap: "var(--gap)" }}>
        <p style={heading}>첫 체크리스트를 만들어 볼까요?</p>
        <StartButton />
      </section>
    </Frame>
  );
}
