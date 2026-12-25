import type { ReactNode } from "react";

// A template is rebuilt on each change of page, so the new page eases in.
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-in">{children}</div>;
}
