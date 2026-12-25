"use client";
import { usePathname } from "next/navigation";

// where each speck falls (% from the left), how long it takes and when it
// starts, in seconds
const specks = [
  [4, 13, 2],
  [11, 17, 9],
  [19, 14, 6],
  [27, 19, 14],
  [36, 15, 1],
  [44, 18, 11],
  [52, 13, 7],
  [59, 16, 3],
  [67, 19, 16],
  [74, 14, 10],
  [82, 17, 5],
  [89, 15, 13],
  [96, 18, 8],
];

// Settled snow along the bottom edge of the Home footer, with a small snowman
// standing in it. It lies over the footer's own padding and adds no height.
export default function FooterSnow() {
  const path = usePathname();
  if (path !== "/" && path !== "/index") return null;
  return (
    <div className="footer-snow" aria-hidden="true">
      {specks.map(([left, time, start]) => (
        <i
          key={left}
          style={{
            left: `${left}%`,
            animationDuration: `${time}s`,
            animationDelay: `-${start}s`,
          }}
        />
      ))}
      <svg className="footer-snowman" viewBox="0 0 60 66">
        <defs>
          <radialGradient id="snowball" cx="0.4" cy="0.3" r="0.8">
            <stop offset="0.45" stopColor="#f7f9fc" />
            <stop offset="1" stopColor="#c3d0e4" />
          </radialGradient>
        </defs>
        <g
          fill="none"
          stroke="#a98468"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 42L6 35M8.500 37.200L8 32M8.500 37.200L3.500 37.500" />
          <path d="M46 42l8-7M51.500 37.200L52 32M51.500 37.200l5 .3" />
        </g>
        <path
          d="M30 29c11 0 18.500 7 18.500 17.500C48.500 57 42 66 30 66S11.500 57 11.500 46.500C11.500 36 19 29 30 29z"
          fill="url(#snowball)"
        />
        <path
          d="M30 1.500c9.800 0 16.500 6.500 16.500 15.500S40 32.500 30 32.500 13.500 26 13.500 17 20.200 1.500 30 1.500z"
          fill="url(#snowball)"
        />
        <circle cx="26" cy="14" r="1.900" fill="#1d2233" />
        <circle cx="37" cy="14" r="1.900" fill="#1d2233" />
        <path
          d="M31 17.500c4-.6 9 .2 13.500 2.300-4.500 1.600-9.500 2-13.300 1.400-2-.4-2-3.400-.2-3.700z"
          fill="#e8794f"
        />
      </svg>
      <svg
        className="footer-drift"
        viewBox="0 0 1200 20"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="drift" x2="0" y2="1">
            <stop offset="0.3" stopColor="#f5f8fc" />
            <stop offset="1" stopColor="#cbd8ea" />
          </linearGradient>
        </defs>
        <path
          d="M0 7C20 5 45 6 75 7c45-1 75 3 125 5 60 1 100 3 180 2.500 70-1.500 120-.5 220-.5 90-1 130 .5 190 0 60-1 80-5 130-6 60-1.500 90-.5 130-1 50-1 60-5.500 100-6.500 20-.5 40 0 50 .5V20H0z"
          fill="url(#drift)"
        />
      </svg>
    </div>
  );
}
