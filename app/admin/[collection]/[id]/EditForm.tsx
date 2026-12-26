"use client";
import { useActionState, useState } from "react";
import {
  collections,
  MAX_FILE,
  type CollectionKey,
  type Field,
  type Values,
} from "@/lib/collections";
import type { Buttons } from "@/lib/projects";
import { readList } from "@/lib/project-lists";
import { save } from "../actions";
import ListField from "./ListField";
import LivePreview from "../../LivePreview";
import { useLive } from "../../useLive";
import ViewSwitch from "../../ViewSwitch";

export default function EditForm({
  collection,
  id,
  values,
  choices,
  children,
}: {
  choices: Buttons;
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
  const live = useLive();
  // the box being typed in, so the preview can show that part
  const [focus, setFocus] = useState("");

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
          f.kind === "list"
            ? readList(data, f.name)
            : local
              ? URL.createObjectURL(file)
              : data.getAll(f.name).join(","),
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
    if (field.kind === "list")
      return <ListField name={field.name} value={value} />;
    if (field.kind === "long") return <textarea {...props} rows={4} />;
    if (field.kind === "checks")
      return (
        <div className="cms-checks" role="group" aria-label={field.label}>
          {choices[field.from!].map((o) => (
            <label key={o.id} className="cms-check">
              <input
                type="checkbox"
                name={field.name}
                value={o.id}
                defaultChecked={value.split(",").includes(o.id)}
              />
              {o.name}
            </label>
          ))}
        </div>
      );
    if (field.from)
      return (
        <select {...props}>
          <option value="">Choose…</option>
          {choices[field.from].map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      );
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
      <ViewSwitch live={live} />
      <div className={live ? "cms-work cms-on" : "cms-work"}>
        <div className="cms-editor">
          {/* The key puts the typed values back after an error. */}
          <form
            key={state.tries}
            id="cms-edit"
            action={action}
            className="cms-form cms-panel"
            onChange={(e) => checkSize(e.currentTarget)}
            onFocus={(e) =>
              setFocus((e.target as Element as HTMLElement).dataset.row ?? "")
            }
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
            values={() => ({ ...typed(), _focus: focus })}
          />
        )}
      </div>
    </>
  );
}
