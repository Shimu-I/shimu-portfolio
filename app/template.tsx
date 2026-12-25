import { ViewTransition, type ReactNode } from "react";

// A template is rebuilt on each change of page, so the old page can fade out
// and the new one fade in. The browser does it; see "page" in globals.css.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="page-view">{children}</div>
    </ViewTransition>
  );
}
