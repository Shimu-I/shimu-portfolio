"use client";
import { startTransition, useActionState, useState } from "react";
import { reorder } from "@/lib/reorder";
import { cleanButtons, type Button, type Buttons } from "@/lib/projects";
import LivePreview from "../LivePreview";
import Rows from "../Rows";
import { saveSetting } from "../settings-actions";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";

const fields = [{ key: "name", label: "Text on the button" }];

export default function ButtonsForm({
  saved,
  children,
}: {
  saved: Buttons;
  children?: React.ReactNode;
}) {
  const [buttons, setButtons] = useState(saved);
  const [state, action, busy] = useActionState(
    saveSetting.bind(null, "buttons"),
    { error: "" },
  );
  const live = useLive();
  const set = (part: Partial<Buttons>) =>
    setButtons((b) => ({ ...b, ...part }));

  // A new button gets its own id at once, so it keeps its projects even
  // when it is renamed later.
  const list = (key: "tabs" | "filters", title: string, one: string) => (
    <Rows
      title={title}
      one={one}
      items={buttons[key]}
      max={key === "tabs" ? 6 : 12}
      blank={{ id: "", name: `New ${one}` }}
      fields={fields}
      onChange={(items: Button[]) =>
        set({
          [key]: items.map((b) => ({
            ...b,
            id: b.id || `b${Date.now().toString(36)}`,
          })),
        })
      }
    />
  );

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
            <input type="hidden" name="value" value={JSON.stringify(buttons)} />
            <small>
              Choose which buttons a project belongs to on its own edit page. A
              filter only shows in a tab that has a project using it.
            </small>
            {list("tabs", "Tabs", "tab")}
            <label>
              Tab that opens first
              <select
                value={buttons.open}
                onChange={(e) => set({ open: e.target.value })}
              >
                {buttons.tabs.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            {list("filters", "Filters", "filter")}
            <p className="cms-error" role="alert">
              {state.error}
            </p>
            <div className="cms-actions">
              {send("publish", "Publish")}
              {send("draft", "Save draft")}
              <button
                type="button"
                className="cms-button cms-quiet"
                onClick={() => setButtons(saved)}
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
            src="/admin/buttons/preview?embed=1&drag=1"
            onMove={(key, from, to) => {
              if (key !== "tabs" && key !== "filters") return;
              setButtons((b) => ({
                ...b,
                [key]: reorder(b[key], Number(from), Number(to)),
              }));
            }}
            values={() => cleanButtons(buttons).value}
          />
        )}
      </div>
    </>
  );
}
