"use client";
import { useLinkStatus } from "next/link";

// A spinner on the menu entry that was clicked, until its page arrives.
export default function Opening() {
  return useLinkStatus().pending ? (
    <span className="cms-opening" role="status" aria-label="Opening" />
  ) : null;
}
