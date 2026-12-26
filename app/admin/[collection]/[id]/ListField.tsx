"use client";
import { useEffect, useRef, useState } from "react";
import {
  highlightColours,
  MAX_ITEMS,
  parseList,
  type Item,
} from "@/lib/project-lists";
import { lineColours, restyle, type Change } from "@/lib/line-style";

// Rows of a heading and its words, to add, remove and reorder.
// The buttons that change the look of the lines picked in a text box.
function LookBar({ of }: { of: number }) {
  const apply = (from: HTMLElement, change: Change) => {
    const box = from.closest("fieldset")!.querySelector("textarea")!;
    const next = restyle(
      box.value,
      box.selectionStart,
      box.selectionEnd,
      change,
    );
    box.value = next.text;
    box.focus();
    box.setSelectionRange(next.from, next.to);
    box.dispatchEvent(new Event("input", { bubbles: true }));
    box.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const button = (change: Change, label: string, colour?: boolean) => (
    <button
      key={change}
      type="button"
      className={colour ? "cms-ink" : "cms-button cms-quiet"}
      data-hl={colour ? change : undefined}
      aria-label={`${label}, section ${of}`}
      title={label}
      // keeps the selection in the text box
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => apply(e.currentTarget, change)}
    >
      {colour ? "" : label}
    </button>
  );
  return (
    <div className="cms-look" role="toolbar" aria-label={`Look, section ${of}`}>
      {button("small", "Small")}
      {button("normal size", "Normal")}
      {button("big", "Big")}
      {button("bold", "Bold")}
      {button("italic", "Italic")}
      <span>Text colour</span>
      {lineColours.map((c) => button(c, `${c} text`, true))}
      {button("usual colour", "Usual colour")}
      {button("clear", "Clear")}
      <small>
        Click in a paragraph or bullet point, or select several, then press a
        button.
      </small>
    </div>
  );
}

export default function ListField({
  name,
  value,
}: {
  name: string;
  value: string;
}) {
  const start = () => parseList(value) ?? [];
  const [rows, setRows] = useState<Item[]>(start);
  const box = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  const sections = name === "sections";
  const one = sections ? "section" : name === "facts" ? "fact" : "tile";

  // tells the preview once a row has been added, removed or moved
  useEffect(() => {
    if (!changed.current) return;
    box.current!.dispatchEvent(new Event("change", { bubbles: true }));
  }, [rows]);

  // the Reset button also brings removed rows back
  useEffect(() => {
    const form = box.current!.closest("form")!;
    const reset = () => setRows(parseList(value) ?? []);
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [value]);

  const change = (next: Item[]) => {
    changed.current = true;
    setRows(next);
  };
  const move = (from: number, step: number) => {
    const next = [...rows];
    next.splice(from + step, 0, ...next.splice(from, 1));
    change(next);
  };

  return (
    <div ref={box} className="cms-list" role="group" id={name}>
      {rows.map((row, i) => (
        <fieldset key={row.id}>
          <legend>
            {sections
              ? String(i + 1).padStart(2, "0")
              : `${name === "facts" ? "Fact" : "Tile"} ${i + 1}`}
          </legend>
          <input type="hidden" name={`${name}__id`} value={row.id} />
          <input
            name={`${name}__name`}
            aria-label={`Heading of ${one} ${i + 1}`}
            defaultValue={row.name}
            maxLength={60}
            required
            data-row={sections ? i : undefined}
          />
          {sections && (
            <input
              name={`${name}__tab`}
              aria-label={`Tab of section ${i + 1}`}
              placeholder="Tab (empty: Summary only)"
              list="cms-tabs"
              defaultValue={row.tab ?? ""}
              maxLength={30}
              data-row={i}
            />
          )}
          {sections && (
            <div
              className="cms-marks"
              role="radiogroup"
              aria-label={`Highlight of section ${i + 1}`}
            >
              <span>Highlight</span>
              {highlightColours.map((c) => (
                <label key={c} data-hl={c} title={c}>
                  <input
                    type="radio"
                    name={`${name}__color_${row.id}`}
                    value={c}
                    aria-label={c}
                    defaultChecked={c === (row.color ?? "blue")}
                    data-row={i}
                  />
                  {c === "none" && "None"}
                </label>
              ))}
            </div>
          )}
          {sections && <LookBar of={i + 1} />}
          {sections ? (
            <textarea
              name={`${name}__text`}
              aria-label={`Text of ${one} ${i + 1}`}
              defaultValue={row.text}
              rows={3}
              maxLength={5000}
              data-row={i}
            />
          ) : (
            <input
              name={`${name}__text`}
              aria-label={`Text of ${one} ${i + 1}`}
              defaultValue={row.text}
              maxLength={60}
            />
          )}
          <div className="cms-actions">
            {(
              [
                ["Move up", -1, i === 0],
                ["Move down", 1, i === rows.length - 1],
              ] as const
            ).map(([label, step, off]) => (
              <button
                key={label}
                type="button"
                className="cms-button cms-quiet"
                aria-label={`${label} ${one} ${i + 1}`}
                disabled={off}
                onClick={() => move(i, step)}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label={`Remove ${one} ${i + 1}`}
              disabled={sections && rows.length === 1}
              onClick={() => change(rows.filter((_, n) => n !== i))}
            >
              Remove
            </button>
          </div>
        </fieldset>
      ))}
      {sections && (
        <datalist id="cms-tabs">
          {[...new Set(rows.flatMap((r) => r.tab ?? []))].map((tab) => (
            <option key={tab} value={tab} />
          ))}
        </datalist>
      )}
      <button
        type="button"
        className="cms-button"
        disabled={rows.length >= MAX_ITEMS}
        onClick={() =>
          change([
            ...rows,
            { id: `new-${crypto.randomUUID()}`, name: "", text: "" },
          ])
        }
      >
        Add a {one}
      </button>
    </div>
  );
}
