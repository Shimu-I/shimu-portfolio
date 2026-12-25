"use client";
import { startTransition } from "react";
import { place } from "./actions";
import LivePreview from "../LivePreview";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";

const nothing = () => ({});

// A list of entries, with the public page beside it.
export default function SplitList({
  src,
  version,
  children,
  collection,
}: {
  collection: string;
  src: string;
  // changes when the list does, so the page is loaded again
  version: string;
  children: React.ReactNode;
}) {
  const live = useLive();
  return (
    <>
      <ViewSwitch live={live} />
      <div className={live ? "cms-work cms-on" : "cms-work"}>
        <div className="cms-editor">{children}</div>
        {live && (
          <LivePreview
            key={version}
            src={src}
            values={nothing}
            // a card dragged in the preview waits for Publish like any move
            onMove={(_, from, to) =>
              startTransition(() => place(collection, from, to))
            }
          />
        )}
      </div>
    </>
  );
}
