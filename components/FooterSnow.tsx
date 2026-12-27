"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pageOf } from "@/lib/footer";
import { restOffScreen } from "@/lib/off-screen";
import Snowballs from "./Snowballs";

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

// Snow along the bottom edge of the footer, to make snowmen with, and a
// few specks falling behind the text. It lies over the footer's own padding
// and adds no height. The admin chooses the pages without it.
export default function FooterSnow({
  noSnow,
  page,
}: {
  noSnow: string[];
  // the page an admin preview stands for
  page?: string;
}) {
  const path = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const none = noSnow.includes(page ?? pageOf(path));
  useEffect(() => {
    if (!none) return restOffScreen(ref.current!);
  }, [none]);
  if (none) return null;
  return (
    <>
      <div ref={ref} className="footer-snow" aria-hidden="true">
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
      </div>
      <Snowballs />
    </>
  );
}
