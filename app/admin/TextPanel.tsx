"use client";
import { useEffect, useState, type RefObject } from "react";
import { largest, smallest, type Rule } from "@/lib/styles";
import { loadStyles, publishStyles } from "./styles-actions";

type Picked = { at: string; words: string };
type Box = HTMLInputElement | HTMLTextAreaElement;

const flat = (text: string) =>
  text.replaceAll("**", "").replace(/\s+/g, " ").trim();

// The box in the editor's form that holds these words.
function holding(words: string) {
  const boxes = Array.from(
    document.querySelectorAll<Box>(
      '#cms-edit textarea, #cms-edit input:not([type]), #cms-edit input[type="text"]',
    ),
  );
  const wanted = flat(words);
  return (
    boxes.find((b) => flat(b.value) === wanted) ??
    boxes.find((b) => wanted.length > 2 && flat(b.value).includes(wanted))
  );
}

// Types into a box the way a person would, so the editor notices.
function type(box: Box, value: string) {
  const proto = Object.getPrototypeOf(box);
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(box, value);
  box.dispatchEvent(new Event("input", { bubbles: true }));
}

// The controls under the preview for the piece of text that was clicked.
export default function TextPanel({
  frame,
}: {
  frame: RefObject<HTMLIFrameElement | null>;
}) {
  const [on, setOn] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [words, setWords] = useState("");
  const [note, setNote] = useState("");
  const [rules, setRules] = useState<Rule[] | null>(null);
  const [changed, setChanged] = useState(false);
  const [hasForm, setHasForm] = useState(true);

  const tell = (message: object) =>
    frame.current?.contentWindow?.postMessage(message, location.origin);

  useEffect(() => {
    loadStyles().then(setRules);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the form is only there once drawn
    setHasForm(!!document.getElementById("cms-edit"));
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      if (e.origin !== location.origin) return;
      // the frame was loaded again
      if (e.data?.type === "cms-text-ready") {
        tell({ type: "cms-text-mode", on });
        if (rules) tell({ type: "cms-styles", rules });
      }
      if (e.data?.type === "cms-text") {
        const box = holding(e.data.words);
        setPicked(e.data);
        setNote("");
        // show the stars of accented words when the box is just this text
        setWords(
          box && flat(box.value) === flat(e.data.words)
            ? box.value
            : e.data.words,
        );
      }
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  });

  useEffect(() => {
    tell({ type: "cms-text-mode", on });
  });
  useEffect(() => {
    if (rules) tell({ type: "cms-styles", rules });
  });

  const rule = rules?.find((r) => r.at === picked?.at);
  const style = (part: Partial<Rule>) => {
    if (!picked || !rules) return;
    const next = { at: picked.at, size: 100, color: "", ...rule, ...part };
    setRules([...rules.filter((r) => r.at !== picked.at), next]);
    setChanged(true);
  };
  const size = rule?.size ?? 100;

  const apply = () => {
    if (!picked) return;
    const box = holding(picked.words);
    if (!box) {
      setNote(
        "These words are not in this form. Change them in their own part of the admin. Size and colour still work here.",
      );
      return;
    }
    const whole = flat(box.value) === flat(picked.words);
    type(box, whole ? words : box.value.replace(picked.words, () => words));
    setPicked({ ...picked, words });
    setNote("Changed in the form. Publish to put it on your site.");
  };

  return (
    <div className="cms-text">
      {changed && rules && (
        <input
          type="hidden"
          name="styles"
          form="cms-edit"
          value={JSON.stringify({ rules })}
        />
      )}
      <div className="cms-actions">
        <button
          type="button"
          className="cms-button cms-quiet"
          aria-pressed={on}
          onClick={() => {
            setOn(!on);
            setPicked(null);
          }}
        >
          Edit text
        </button>
        {on && !picked && <small>Click any text in the preview.</small>}
        {!hasForm && changed && rules && (
          <button
            type="button"
            className="cms-button"
            onClick={async () => {
              await publishStyles(rules);
              setChanged(false);
              setNote("Published. It is on your site now.");
            }}
          >
            Publish text styles
          </button>
        )}
      </div>
      {on && picked && (
        <div className="cms-textbox">
          <textarea
            aria-label="Words"
            rows={2}
            value={words}
            onChange={(e) => setWords(e.target.value)}
          />
          <div className="cms-actions">
            <button type="button" className="cms-button" onClick={apply}>
              Change words
            </button>
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label="Smaller text"
              disabled={size <= smallest}
              onClick={() => style({ size: size - 10 })}
            >
              A−
            </button>
            <span>{size}%</span>
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label="Bigger text"
              disabled={size >= largest}
              onClick={() => style({ size: size + 10 })}
            >
              A+
            </button>
            <label className="cms-colour">
              Colour
              <input
                type="color"
                value={rule?.color || "#4d8dff"}
                onChange={(e) => style({ color: e.target.value })}
              />
            </label>
            <button
              type="button"
              className="cms-button cms-quiet"
              onClick={() => style({ size: 100, color: "" })}
            >
              Usual style
            </button>
          </div>
        </div>
      )}
      {note && <small role="status">{note}</small>}
    </div>
  );
}
