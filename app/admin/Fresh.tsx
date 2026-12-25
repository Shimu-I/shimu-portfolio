"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const OLD = 20_000;

// The browser keeps an admin page for a few minutes and shows it at once when
// it is opened again. If that copy is not recent, this fetches the page again
// behind it, so new messages and visits still appear.
export default function Fresh({ at }: { at: number }) {
  const router = useRouter();
  useEffect(() => {
    if (Date.now() - at > OLD) router.refresh();
    // once for each visit, even if this computer's clock is wrong
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
