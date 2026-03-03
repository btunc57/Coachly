export default function CoachlyLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="36" height="36" rx="10" fill="#2563EB" />
      {/* Mikrofon gövdesi */}
      <rect x="14" y="7" width="8" height="13" rx="4" fill="white" />
      {/* Mikrofon yayı */}
      <path
        d="M10 18c0 4.418 3.582 8 8 8s8-3.582 8-8"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Kablo */}
      <line x1="18" y1="26" x2="18" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" />
      {/* Taban */}
      <line x1="13" y1="30" x2="23" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
