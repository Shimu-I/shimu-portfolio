import { ViewTransition, type ReactNode } from "react";
import Stardust from "@/components/Stardust";

// A template is rebuilt on each change of page, so the old page can sink into
// the dark and the new one gather out of it. The browser does it; see "page" in
// globals.css.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="page-view">
        <Stardust />
        {children}
      </div>
    </ViewTransition>
  );
}
