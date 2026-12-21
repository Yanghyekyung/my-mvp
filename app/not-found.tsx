import Link from "next/link";
import { Notice } from "./_ui/Notice";
import { primaryButton, primaryButtonClass } from "./_ui/tokens";

// 없는 주소(404). Next 기본의 영어 화면 대신 다른 안내 화면과 같은 모양으로 알린다.
export default function NotFound() {
  return (
    <Notice
      heading="찾을 수 없는 화면"
      action={
        <Link
          href="/trips"
          className={`block text-center ${primaryButtonClass}`}
          style={primaryButton}
        >
          내 준비물 리스트
        </Link>
      }
    >
      <p>주소가 잘못됐거나 없어진 화면입니다.</p>
    </Notice>
  );
}
