"use client";
import LivePreview from "../LivePreview";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";

const nothing = () => ({});

// A list of entries, with the public page beside it.
export default function SplitList({
  src,
  version,
  children,
}: {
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
        {live && <LivePreview key={version} src={src} values={nothing} />}
      </div>
    </>
  );
}
