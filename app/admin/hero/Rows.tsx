import { useState } from "react";

type Spec = { key: string; label: string; options?: string[] };

// A short list that can be added to, edited, reordered and emptied.
export default function Rows<T extends Record<string, string>>({
  title,
  one,
  items,
  max,
  blank,
  fields,
  onChange,
}: {
  title: string;
  one: string;
  items: T[];
  max: number;
  blank: T;
  fields: Spec[];
  onChange: (items: T[]) => void;
}) {
  // Takes one out and puts it where another is: arrows and dragging.
  const [dragged, setDragged] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <fieldset>
      <legend>{title}</legend>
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
          <div className="cms-pair">
            {fields.map((f) => {
              const props = {
                "aria-label": `${f.label} of ${one} ${i + 1}`,
                value: item[f.key],
                onChange: (e: { target: { value: string } }) =>
                  onChange(
                    items.map((x, n) =>
                      n === i ? { ...x, [f.key]: e.target.value } : x,
                    ),
                  ),
              };
              return (
                <label key={f.key}>
                  {f.label}
                  {f.options ? (
                    <select {...props}>
                      {f.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input {...props} />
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
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label={`Remove ${one} ${i + 1}`}
              onClick={() => onChange(items.filter((_, n) => n !== i))}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
      {items.length < max && (
        <button
          type="button"
          className="cms-button cms-quiet"
          onClick={() => onChange([...items, blank])}
        >
          Add a {one}
        </button>
      )}
    </fieldset>
  );
}
