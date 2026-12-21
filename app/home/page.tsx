import NewTripScreen from "../trips/new/NewTripScreen";

// 로그인한 사람의 메인 화면: 만들기 화면(/trips/new)과 같다. 준비물 리스트가 있는 사람은
// 맨 위에 "내 여행 리스트 보기"가 더 나온다 (2026-12-21, docs/design.md "메인 화면" 참고).
// 주소는 `/`이다. proxy.ts가 로그인한 사람의 `/` 요청을 여기로 보낸다(rewrite).
// 로그아웃한 사람의 `/`는 랜딩(app/page.tsx)이다.
export default function HomePage({ searchParams }: PageProps<"/home">) {
  return <NewTripScreen searchParams={searchParams} />;
}
