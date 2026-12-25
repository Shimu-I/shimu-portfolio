import { useState } from "react";

export type Spec = {
  key: string;
  label: string;
  options?: string[];
  long?: boolean;
  // can be filled by choosing a file
  picture?: boolean;
};

// A short list that can be added to, edited, reordered and emptied.
export default function Rows<T extends Record<string, string>>({
  title,
  one,
  items,
  max,
  blank,
  fields,
  onChange,
  name,
  folded,
  onPicture,
}: {
  title: string;
  one: string;
  items: T[];
  max?: number;
  // left out for a list whose entries are only reordered
  blank?: T;
  fields: Spec[];
  onChange: (items: T[]) => void;
  // a heading for each entry
  name?: (item: T) => string;
  folded?: boolean;
  onPicture?: (file: File) => Promise<string | null>;
}) {
  // Takes one out and puts it where another is: arrows and dragging.
  const [dragged, setDragged] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  const change = (i: number, key: string, value: string) =>
    onChange(items.map((x, n) => (n === i ? { ...x, [key]: value } : x)));
  const list = (
    <>
      {items.map((item, i) => (
        <div
          key={i}
          className={dragged === i ? "cms-row cms-dragged" : "cms-row"}
          onDragOver={(e) => dragged !== null && e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragged !== null) move(dragged, i);
            setDragged(null);
          }}
        >
          {/* Only the handle drags, so text in the boxes can be selected. */}
          <span
            className="cms-grip"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", String(i));
              setDragged(i);
            }}
            onDragEnd={() => setDragged(null)}
            title={`Drag ${one} ${i + 1}`}
          >
            ⠿ Drag to move
          </span>
          {name && <b>{name(item)}</b>}
          <div className="cms-pair">
            {fields.map((f) => {
              const props = {
                "aria-label": `${f.label} of ${one} ${i + 1}`,
                value: item[f.key],
                onChange: (e: { target: { value: string } }) =>
                  change(i, f.key, e.target.value),
              };
              return (
                <label key={f.key} className={f.long ? "cms-wide" : undefined}>
                  {f.label}
                  {f.options ? (
                    <select {...props}>
                      {f.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : f.long ? (
                    <textarea rows={3} {...props} />
                  ) : (
                    <input {...props} />
                  )}
                  {f.picture && onPicture && (
                    <input
                      type="file"
                      aria-label={`Upload ${f.label} of ${one} ${i + 1}`}
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={async (e) => {
                        const input = e.currentTarget;
                        const file = input.files?.[0];
                        const url = file && (await onPicture(file));
                        if (url) change(i, f.key, url);
                        input.value = "";
                      }}
                    />
                  )}
                </label>
              );
            })}
          </div>
          <div className="cms-actions">
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label={`Move ${one} ${i + 1} up`}
              disabled={i === 0}
              onClick={() => move(i, i - 1)}
            >
              ↑
            </button>
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label={`Move ${one} ${i + 1} down`}
              disabled={i === items.length - 1}
              onClick={() => move(i, i + 1)}
            >
              ↓
            </button>
            {blank && (
              <button
                type="button"
                className="cms-button cms-quiet"
                aria-label={`Remove ${one} ${i + 1}`}
                onClick={() => onChange(items.filter((_, n) => n !== i))}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      ))}
      {blank && items.length < (max ?? Infinity) && (
        <button
          type="button"
          className="cms-button cms-quiet"
          onClick={() => onChange([...items, blank])}
        >
          Add a {one}
        </button>
      )}
    </>
  );
  return folded ? (
    <details className="cms-group">
      <summary>
        {title} ({items.length})
      </summary>
      {list}
    </details>
  ) : (
    <fieldset>
      <legend>{title}</legend>
      {list}
    </fieldset>
  );
}
