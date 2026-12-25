"use client";
import { startTransition, useActionState, useState } from "react";
import { reorder } from "@/lib/reorder";
import { cleanContact, cleanMenu, cleanPages } from "@/lib/site";
import LivePreview from "./LivePreview";
import Rows, { type Spec } from "./Rows";
import { saveSetting } from "./settings-actions";
import { useLive } from "./useLive";
import ViewSwitch from "./ViewSwitch";

const clean = { menu: cleanMenu, contact: cleanContact, pages: cleanPages };

export type Box = Spec | { heading: string };
export type List = {
  key: string;
  title: string;
  one: string;
  max: number;
  blank: Record<string, string>;
  fields: Spec[];
};

type Value = Record<string, unknown>;

// A form of text boxes and short lists, with the live preview beside it.
export default function SiteForm({
  setting,
  saved,
  boxes,
  lists = [],
  children,
}: {
  setting: keyof typeof clean;
  saved: object;
  boxes: Box[];
  lists?: List[];
  children?: React.ReactNode;
}) {
  const [value, setValue] = useState(saved as Value);
  const [state, action, busy] = useActionState(
    saveSetting.bind(null, setting),
    { error: "" },
  );
  const live = useLive();
  const set = (key: string, v: unknown) =>
    setValue((old) => ({ ...old, [key]: v }));

  const send = (intent: string, text: string) => (
    <button
      className={"cms-button" + (intent === "publish" ? "" : " cms-quiet")}
      name="intent"
      value={intent}
      disabled={busy}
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
            // Enter in a box must not publish by itself.
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.target instanceof HTMLInputElement)
                e.preventDefault();
            }}
          >
            <input type="hidden" name="value" value={JSON.stringify(value)} />
            {boxes.map((b) => {
              if ("heading" in b) return <h2 key={b.heading}>{b.heading}</h2>;
              const props = {
                value: String(value[b.key] ?? ""),
                onChange: (e: { target: { value: string } }) =>
                  set(b.key, e.target.value),
              };
              return (
                <label key={b.key}>
                  {b.label}
                  {b.options ? (
                    <select {...props}>
                      {b.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : b.long ? (
                    <textarea rows={3} {...props} />
                  ) : (
                    <input {...props} />
                  )}
                </label>
              );
            })}
            {lists.map((l) => (
              <Rows
                key={l.key}
                title={l.title}
                one={l.one}
                max={l.max}
                blank={l.blank}
                fields={l.fields}
                items={value[l.key] as Record<string, string>[]}
                onChange={(items) => set(l.key, items)}
              />
            ))}
            <p className="cms-error" role="alert">
              {state.error}
            </p>
            <div className="cms-actions">
              {send("publish", "Publish")}
              {send("draft", "Save draft")}
              <button
                type="button"
                className="cms-button cms-quiet"
                onClick={() => setValue(saved as Value)}
              >
                Reset
              </button>
              {send("preview", "Save and preview")}
            </div>
          </form>
          {children}
        </div>
        {live && (
          <LivePreview
            src={`/admin/${setting}/preview?embed=1&drag=1`}
            onMove={(key, from, to) =>
              setValue((old) => ({
                ...old,
                [key]: reorder(old[key] as unknown[], Number(from), Number(to)),
              }))
            }
            values={() => clean[setting](value).value}
          />
        )}
      </div>
    </>
  );
}
