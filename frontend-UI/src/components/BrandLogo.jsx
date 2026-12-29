export default function BrandLogo({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Outer rounded square */}
      <rect width="40" height="40" rx="11" fill="#0F172A" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        stroke="#2563EB"
        strokeOpacity="0.65"
        strokeWidth="1.5"
      />

      {/* Resume document silhouette with folded corner */}
      <path
        d="M11 9.5C11 8.67157 11.6716 8 12.5 8H22.5L28 13.5V29.5C28 30.3284 27.3284 31 26.5 31H12.5C11.6716 31 11 30.3284 11 29.5V9.5Z"
        fill="#1E293B"
        stroke="#60A5FA"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 8V13.5H28"
        stroke="#60A5FA"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Resume text lines */}
      <line
        x1="14.5"
        y1="14.5"
        x2="19.5"
        y2="14.5"
        stroke="#93C5FD"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="14.5"
        y1="25.5"
        x2="23.5"
        y2="25.5"
        stroke="#475569"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* PulseAI waveform cutting across the resume */}
      <path
        d="M8.5 20.5H13.5L15.8 16.5L18.5 24L21.2 18.2L23 20.5H31.5"
        stroke="#34D399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Scope reticle / AI spark accent */}
      <circle cx="29.5" cy="10.5" r="3" fill="#2563EB" />
      <circle cx="29.5" cy="10.5" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}
