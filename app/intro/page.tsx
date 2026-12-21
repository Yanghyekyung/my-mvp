// 랜딩을 로그인 여부와 상관없이 보는 주소 (2026-12-21). `/`는 로그인한 사람에게 메인이 보인다.
// 내용은 app/page.tsx와 같다. proxy.ts의 PUBLIC_PATHS에 있어 로그인 없이도 열린다.
export { default, metadata } from "../page";
