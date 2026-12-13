import { Suspense } from "react";
import { LoginButton } from "./LoginButton";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-xl font-bold">여행 전 체크리스트</h1>
      <p>체크리스트를 만들고 보려면 로그인해 주세요.</p>
      <Suspense fallback={<p>불러오는 중…</p>}>
        <LoginState searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function LoginState({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  return <LoginButton failed={Boolean(error)} />;
}
