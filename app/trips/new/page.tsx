import NewTripScreen from "./NewTripScreen";

// 만들기 화면. 로그인하지 않아도 열린다 (2026-12-21).
export default function NewTripPage({ searchParams }: PageProps<"/trips/new">) {
  return <NewTripScreen searchParams={searchParams} />;
}
