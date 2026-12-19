// 아이콘은 Google의 Material Symbols(Outlined, 굵기 400, 24dp)를 쓴다. (Apache License 2.0)
// 출처: https://github.com/google/material-design-icons (symbols/web/<이름>/materialsymbolsoutlined/<이름>_24px.svg)
// 새 아이콘이 필요하면 같은 폴더의 24px SVG에서 <path d="…">만 옮겨 아래 표에 더한다. 다른 세트와 섞지 않는다.
const paths = {
  check: "M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z",
  calendar_today:
    "M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z",
  chevron_left: "M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z",
  chevron_right: "M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z",
  expand_more: "M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 24 }: { name: IconName; size?: 20 | 24 | 40 | 48 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}
