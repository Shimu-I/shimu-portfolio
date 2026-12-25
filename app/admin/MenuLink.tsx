"use client";
import Link from "next/link";
import { useRef, useState, type ComponentProps } from "react";

// A menu entry that starts loading its page while the pointer rests on it, so
// the page is usually there by the time it is clicked.
export default function MenuLink(props: ComponentProps<typeof Link>) {
  const [near, setNear] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const leave = () => {
    clearTimeout(rest.current);
    setNear(false);
  };
  return (
    <Link
      {...props}
      prefetch={near ? true : null}
      // a pointer only passing over on its way elsewhere loads nothing
      onMouseEnter={() => {
        rest.current = setTimeout(() => setNear(true), 50);
      }}
      onMouseLeave={leave}
      onTouchStart={() => setNear(true)}
      onFocus={() => setNear(true)}
      onBlur={leave}
    />
  );
}
