"use client";
import { useActionState, useState, useSyncExternalStore } from "react";
import {
  collections,
  MAX_FILE,
  type CollectionKey,
  type Field,
  type Values,
} from "@/lib/collections";
import { save } from "../actions";
import LivePreview from "./LivePreview";

// Whether the split view is on, remembered in this browser.
const KEY = "cms-live";
const subscribe = (changed: () => void) => {
  window.addEventListener(KEY, changed);
  return () => window.removeEventListener(KEY, changed);
};
const isLive = () => localStorage.getItem(KEY) === "on";
const setLive = (on: boolean) => {
  localStorage.setItem(KEY, on ? "on" : "off");
  window.dispatchEvent(new Event(KEY));
};

export default function EditForm({
  collection,
  id,
  values,
  children,
}: {
  collection: CollectionKey;
  id: string | null;
  values: Values;
  children?: React.ReactNode;
}) {
  const [state, action, busy] = useActionState(
    save.bind(null, collection, id),
    { error: "", values, tries: 0 },
  );
  const [tooBig, setTooBig] = useState(false);
  const live = useSyncExternalStore(subscribe, isLive, () => false);

  // What is in the form right now, for the preview. A chosen picture is
  // shown from this computer until it is saved.
  const typed = () => {
    const form = document.getElementById("cms-edit") as HTMLFormElement;
    const data = new FormData(form);
    return Object.fromEntries(
      (collections[collection].fields as Field[]).map((f) => {
        const file = data.get(`${f.name}__file`);
        const local =
          f.kind === "picture" && file instanceof File && file.size > 0;
        return [
          f.name,
          local ? URL.createObjectURL(file) : String(data.get(f.name) ?? ""),
        ];
      }),
    );
  };

  // One request carries all the files, and the host caps its size.
  const checkSize = (form: HTMLFormElement) => {
    const total = Array.from(
      form.querySelectorAll<HTMLInputElement>("input[type=file]"),
    ).reduce((sum, input) => sum + (input.files?.[0]?.size ?? 0), 0);
    setTooBig(total > MAX_FILE);
  };

  const control = (field: Field) => {
    const value = state.values[field.name] ?? "";
    const props = {
      id: field.name,
      name: field.name,
      defaultValue: value,
      required: field.required,
    };
    if (field.kind === "long") return <textarea {...props} rows={4} />;
    if (field.options)
      return (
        <select {...props}>
          <option value="">Choose…</option>
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
    return <input {...props} />;
  };

  return (
    <>
      <div className="cms-actions cms-views" role="group" aria-label="View">
        {[false, true].map((on) => (
          <button
            key={String(on)}
            type="button"
            className="cms-button cms-quiet"
            aria-pressed={live === on}
            onClick={() => setLive(on)}
          >
            {on ? "Live preview" : "Editor only"}
          </button>
        ))}
      </div>
      <div className={live ? "cms-work cms-on" : "cms-work"}>
        <div className="cms-editor">
          {/* The key puts the typed values back after an error. */}
          <form
            key={state.tries}
            id="cms-edit"
            action={action}
            className="cms-form cms-panel"
            onChange={(e) => checkSize(e.currentTarget)}
          >
            {(collections[collection].fields as Field[]).map((f) => (
              <div key={f.name} className="cms-field">
                <label htmlFor={f.name}>
                  {f.label}
                  {f.required && " *"}
                </label>
                {control(f)}
                {f.hint && <small>{f.hint}</small>}
                {(f.kind === "picture" || f.kind === "document") && (
                  <label className="cms-file">
                    {f.kind === "picture"
                      ? "Or upload a picture (up to 4 MB)"
                      : "Or upload a PDF (up to 4 MB)"}
                    <input
                      type="file"
                      name={`${f.name}__file`}
                      accept={
                        f.kind === "picture"
                          ? "image/png,image/jpeg,image/webp,image/gif"
                          : "application/pdf"
                      }
                    />
                  </label>
                )}
              </div>
            ))}
            <p className="cms-error" role="alert">
              {tooBig ? "The files are over 4 MB together." : state.error}
            </p>
            <div className="cms-actions">
              <button
                className="cms-button"
                name="intent"
                value="publish"
                disabled={busy || tooBig}
              >
                Publish
              </button>
              <button
                className="cms-button cms-quiet"
                name="intent"
                value="draft"
                disabled={busy || tooBig}
              >
                Save draft
              </button>
              <button type="reset" className="cms-button cms-quiet">
                Reset
              </button>
              <button
                className="cms-button cms-quiet"
                name="intent"
                value="preview"
                disabled={busy || tooBig}
              >
                Save and preview
              </button>
            </div>
          </form>
          {children}
        </div>
        {live && (
          <LivePreview
            key={state.tries}
            src={`/admin/${collection}/preview?embed=1${id ? `&id=${id}` : ""}`}
            values={typed}
          />
        )}
      </div>
    </>
  );
}
