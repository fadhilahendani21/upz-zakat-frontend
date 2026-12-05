import { useId } from "react";

export default function IslamicPattern({ className = "", style }) {
  const patternId = useId();

  return (
    <svg
      aria-hidden="true"
      className={className}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id={patternId}
          width="64"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          {/* Bintang 8 sudut utama (Rub el Hizb) di tengah sel */}
          <rect
            x="18"
            y="18"
            width="28"
            height="28"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <polygon
            points="32,12.2 51.8,32 32,51.8 12.2,32"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
          />

          {/* Roset bintang kecil di dalam */}
          <rect
            x="25.5"
            y="25.5"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeOpacity="0.65"
          />
          <polygon
            points="32,22.8 41.2,32 32,41.2 22.8,32"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeOpacity="0.65"
          />

          {/* Seperempat bintang di 4 sudut agar menyambung mulus antar tile */}
          <path
            d="M0 14H14V0 M50 0V14H64 M0 50H14V64 M50 64V50H64"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <path
            d="M19.8 0L0 19.8 M44.2 0L64 19.8 M0 44.2L19.8 64 M64 44.2L44.2 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.95"
          />

          {/* Garis penghubung kisi antar bintang */}
          <path
            d="M32 0V12.2 M32 51.8V64 M0 32H12.2 M51.8 32H64 M14 14L18 18 M50 14L46 18 M14 50L18 46 M50 50L46 46"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeOpacity="0.75"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
