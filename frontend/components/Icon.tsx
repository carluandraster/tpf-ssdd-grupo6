import { CSSProperties } from 'react';
const paths = {
  paw: (
    <>
      <ellipse cx="5" cy="8" rx="2.2" ry="3" transform="rotate(-25 5 8)" />
      <ellipse cx="10" cy="5" rx="2.2" ry="3" />
      <ellipse cx="16" cy="5" rx="2.2" ry="3" />
      <ellipse cx="21" cy="9" rx="2" ry="3" transform="rotate(25 21 9)" />
      <path d="M12 11c-3 0-4 3-6 5-3 4 0 7 4 5 2-1 3-1 5 0 4 2 7-1 4-5-2-2-4-5-7-5Z" />
    </>
  ),
  home: (
    <>
      <path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9" />
    </>
  ),
  pets: (
    <>
      <path d="m6 8-3-4v9l3 6h12l3-6V4l-3 4M9 13h.01M15 13h.01M10 17h4" />
      <path d="M6 8c3-3 9-3 12 0" />
    </>
  ),
  device: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="3" />
      <path d="M10 6h4m-3 12h2" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="7" r="3" />
      <path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 4v3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 22v-2a8 8 0 0 1 16 0v2" />
    </>
  ),
  wifi: (
    <>
      <path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0" />
      <circle cx="12" cy="20" r="1" />
    </>
  ),
  battery: (
    <>
      <rect x="2" y="6" width="18" height="12" rx="2" />
      <path d="M23 10v4M5 9v6m3-6v6m3-6v6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  sound: (
    <>
      <path d="m3 9 5 0 5-5v16l-5-5H3ZM17 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
    </>
  ),
  file: (
    <>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M8 7h8M8 11h8M8 15h5" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  edit: (
    <>
      <path d="m14 4 6 6M4 20l5-1L21 7a2 2 0 0 0-4-4L5 15Z" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  logout: (
    <>
      <path d="M10 3H4v18h6m5-14 5 5-5 5M8 12h12" />
    </>
  ),
  chevron: <path d="m8 4 8 8-8 8" />,
  link: (
    <>
      <path d="m10 14 4-4m-5-2 3-3a5 5 0 0 1 7 7l-3 3m-1 1-3 3a5 5 0 0 1-7-7l3-3" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7a9 9 0 0 0-15-2L2 8m0-6v6h6M4 17a9 9 0 0 0 15 2l3-3m0 6v-6h-6" />
    </>
  ),
  alert: (
    <>
      <path d="m12 3 10 18H2Z" />
      <path d="M12 9v5m0 3h.01" />
    </>
  ),
  shield: (
    <>
      <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
};
export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 22,
  style,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === 'paw' ? 'currentColor' : 'none'}
      stroke={name === 'paw' ? 'none' : 'currentColor'}
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={style}
    >
      {paths[name]}
    </svg>
  );
}
