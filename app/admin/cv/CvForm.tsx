"use client";
import { startTransition, useActionState, useState } from "react";
import { MAX_FILE } from "@/lib/collections";
import LivePreview from "../LivePreview";
import { saveSetting } from "../settings-actions";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";

export default function CvForm({
  saved,
  children,
}: {
  saved: string;
  children?: React.ReactNode;
}) {
  const [file, setFile] = useState(saved);
  // a PDF chosen but not yet saved
  const [chosen, setChosen] = useState("");
  const [tooBig, setTooBig] = useState(false);
  const [state, action, busy] = useActionState(saveSetting.bind(null, "cv"), {
    error: "",
  });
  const live = useLive();

  const send = (intent: string, text: string) => (
    <button
      className={"cms-button" + (intent === "publish" ? "" : " cms-quiet")}
      name="intent"
      value={intent}
      disabled={busy || tooBig}
    >
      {text}
    </button>
  );

  return (
    <>
      <ViewSwitch live={live} />
      <div className={live ? "cms-work cms-on" : "cms-work"}>
        <div className="cms-editor">
          <form
            id="cms-edit"
            className="cms-form cms-panel"
            onSubmit={(e) => {
              e.preventDefault();
              const by = (e.nativeEvent as SubmitEvent).submitter;
              const data = new FormData(e.currentTarget, by);
              startTransition(() => action(data));
            }}
          >
            <input
              type="hidden"
              name="value"
              value={JSON.stringify({ file })}
            />
            <p role="note">
              {file
                ? "Your own PDF is in use."
                : "The demo CV is in use. Upload yours to replace it."}
            </p>
            <label className="cms-file">
              Upload your CV as a PDF (up to 4 MB)
              <input
                type="file"
                name="file__file"
                accept="application/pdf"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  setTooBig((picked?.size ?? 0) > MAX_FILE);
                  setChosen(picked ? URL.createObjectURL(picked) : "");
                }}
              />
            </label>
            <small>
              It is shown on the CV page and given out by every Download CV
              button.
            </small>
            <p className="cms-error" role="alert">
              {tooBig ? "The PDF is over 4 MB." : state.error}
            </p>
            <div className="cms-actions">
              {send("publish", "Publish")}
              {send("draft", "Save draft")}
              <button
                type="reset"
                className="cms-button cms-quiet"
                onClick={() => {
                  setFile(saved);
                  setChosen("");
                  setTooBig(false);
                }}
              >
                Reset
              </button>
              <button
                type="reset"
                className="cms-button cms-quiet"
                onClick={() => {
                  setFile("");
                  setChosen("");
                  setTooBig(false);
                }}
              >
                Use the demo CV
              </button>
              {send("preview", "Save and preview")}
            </div>
          </form>
          {children}
        </div>
        {live && (
          <LivePreview
            src="/admin/cv/preview?embed=1"
            values={() => ({ file: chosen || file })}
          />
        )}
      </div>
    </>
  );
}
