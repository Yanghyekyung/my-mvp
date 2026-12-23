import { Suspense } from "react";
import { Notice } from "@/app/_ui/Notice";
import { Loading } from "@/app/_ui/Loading";
import { LoginButton } from "./LoginButton";

// 로그인 화면: 제목 → 안내 한 줄 → 핵심 버튼 1개 (docs/design.md "폼 화면").
// 로그인 전이라 "처음으로" 링크는 두지 않는다.
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Notice
      back={false}
      heading="여행 준비물, 빠짐없이 챙겨요"
      action={
        <Suspense fallback={<Loading />}>
          <LoginState searchParams={searchParams} />
        </Suspense>
      }
    >
      {/* 만들기 화면의 로그인 안내 창과 같은 문구다 (2026-12-23, 메이커) */}
      <p>
        로그인하면 맞춤 준비물 리스트를 바로 만들고, 여행 전까지 필요한 준비물을
        하나씩 체크할 수 있어요.
      </p>
    </Notice>
  );
}

async function LoginState({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  return <LoginButton failed={Boolean(error)} />;
}
