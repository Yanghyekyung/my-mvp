// 만들기 시안 B. 확인용이며 저장하지 않는다. 디자인이 정해지면 지운다.
import Link from "next/link";
import { sub, title } from "../_mock/tokens";
import { Frame } from "../_mock/ui";
import Form from "../_new/FormB";

export default function NewB() {
  return (
    <Frame>
      <header className="flex flex-col" style={{ gap: 8 }}>
        <Link href="/" className="text-sm underline" style={sub}>
          처음으로
        </Link>
        <h1 style={title}>새 체크리스트</h1>
        <p className="text-base">
          목적지와 날짜를 정하면 위험지역·날씨·입국 절차·준비물이 한 곳에 모입니다.
        </p>
      </header>
      <Form />
    </Frame>
  );
}
