import { useId } from "react";

const B = "M12 3H38a13.5 13.5 0 0 1 0 27H7V8a5 5 0 0 1 5-5ZM7 26H40.5a17.5 17.5 0 0 1 0 35H12a5 5 0 0 1-5-5Z";
const S = "M64 17H28a6 6 0 0 0-6 6v3a6 6 0 0 0 6 6h9a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H0";

/** Studio Builder's own logo: two blocks that lock into a B, with the S as the gap between them. It takes the person's builder colours. src/app/icon.svg is the same mark for browser tabs. */
export function Logo() {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <mask id={`${id}gap`}>
        <rect width="64" height="64" fill="white" />
        <path d={S} fill="none" stroke="black" strokeWidth="6.5" />
      </mask>
      <clipPath id={`${id}top`}>
        <path d={`${S}V0H64Z`} />
      </clipPath>
      <g mask={`url(#${id}gap)`}>
        <path className="sb-logo-bottom" d={B} />
        <path className="sb-logo-top" d={B} clipPath={`url(#${id}top)`} />
      </g>
    </svg>
  );
}
