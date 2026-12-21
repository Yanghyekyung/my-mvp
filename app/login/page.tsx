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
      heading="여행 전 준비물 리스트"
      action={
        <Suspense fallback={<Loading />}>
          <LoginState searchParams={searchParams} />
        </Suspense>
      }
    >
      <p>준비물 리스트를 만들고 보려면 로그인해 주세요.</p>
    </Notice>
  );
}

async function LoginState({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  return <LoginButton failed={Boolean(error)} />;
}
