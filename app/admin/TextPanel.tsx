"use client";
import { useEffect, useState, type RefObject } from "react";
import {
  largest,
  phoneLargest,
  phoneSmallest,
  smallest,
  type PhoneLook,
  type Rule,
} from "@/lib/styles";
import PhoneControls from "./PhoneControls";
import { publishStyles } from "./styles-actions";

export type Picked = {
  at: string;
  words: string;
  kind: string;
  top: number;
  up: boolean;
};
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

const short = (text: string) => {
  const words = flat(text);
  return words.length > 60 ? `${words.slice(0, 60)}…` : words;
};

// Types into a box the way a person would, so the editor notices.
function type(box: Box, value: string) {
  const proto = Object.getPrototypeOf(box);
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(box, value);
  box.dispatchEvent(new Event("input", { bubbles: true }));
}

// The controls for what was clicked in the preview: a piece of text, or in the
// phone view any part of the page, changed on phones only.
export default function TextPanel({
  frame,
  phone,
  open,
  rules,
  changed,
  onRules,
}: {
  frame: RefObject<HTMLIFrameElement | null>;
  phone: boolean;
  // start with editing on
  open: boolean;
  rules: Rule[] | null;
  // whether some of them wait to be published
  changed: boolean;
  onRules: (rules: Rule[], waiting?: boolean) => void;
}) {
  const [on, setOn] = useState(open);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [words, setWords] = useState("");
  const [note, setNote] = useState("");
  const [hasForm, setHasForm] = useState(true);

  const tell = (message: object) =>
    frame.current?.contentWindow?.postMessage(message, location.origin);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the form is only there once drawn
    setHasForm(!!document.getElementById("cms-edit"));
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      if (e.origin !== location.origin) return;
      // the frame was loaded again
      if (e.data?.type === "cms-text-ready") {
        setPicked(null);
        tell({ type: "cms-text-mode", on, phone });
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
    tell({ type: "cms-text-mode", on, phone });
  });
  useEffect(() => {
    if (rules) tell({ type: "cms-styles", rules });
  });

  const rule = rules?.find((r) => r.at === picked?.at);
  const style = (part: Partial<Rule>) => {
    if (!picked || !rules) return;
    const next = { at: picked.at, size: 100, color: "", ...rule, ...part };
    onRules([...rules.filter((r) => r.at !== picked.at), next]);
  };
  const look = rule?.phone ?? {};
  const onPhone = (part: PhoneLook) => style({ phone: { ...look, ...part } });
  const size = (phone && look.size) || (rule?.size ?? 100);
  const resize = (by: number) =>
    phone ? onPhone({ size: size + by }) : style({ size: size + by });
  const colour = (phone && look.color) || rule?.color || "#4d8dff";
  const phoneChanges = rules?.filter((r) => r.phone).length ?? 0;

  const step = phone ? 5 : 10;
  // a whole card or section has too many words to edit in one box
  const writable =
    !!picked?.words &&
    (phone ? hasForm && !/^(Box|Picture)/.test(picked.kind) : true);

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
          {phone ? "Edit phone view" : "Edit text"}
        </button>
        {on && !picked && (
          <small>
            {phone
              ? "Click anything on the phone: text, a picture, a button or a card. Changes show on phones only. Turn this off to open menus and project windows."
              : "Click any text in the preview."}
          </small>
        )}
        {!hasForm && changed && rules && (
          <button
            type="button"
            className="cms-button"
            onClick={async () => {
              await publishStyles(rules);
              onRules(rules, false);
              setNote("Published. It is on your site now.");
            }}
          >
            {phone ? "Publish phone view" : "Publish text styles"}
          </button>
        )}
      </div>
      {on && picked && (
        <div className="cms-textbox">
          {phone && (
            <p>
              <b>{picked.kind}</b>
              {picked.words && ` “${short(picked.words)}”`}
            </p>
          )}
          {writable && (
            <>
              <textarea
                aria-label="Words"
                rows={2}
                value={words}
                onChange={(e) => setWords(e.target.value)}
              />
              <button type="button" className="cms-button" onClick={apply}>
                Change words
              </button>
              {phone && (
                <small>Words change on computers and phones alike.</small>
              )}
            </>
          )}
          <div className="cms-actions">
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label={phone ? "Smaller" : "Smaller text"}
              disabled={size <= (phone ? phoneSmallest : smallest)}
              onClick={() => resize(-step)}
            >
              A−
            </button>
            <span>{size}%</span>
            <button
              type="button"
              className="cms-button cms-quiet"
              aria-label={phone ? "Bigger" : "Bigger text"}
              disabled={size >= (phone ? phoneLargest : largest)}
              onClick={() => resize(step)}
            >
              A+
            </button>
            <label className="cms-colour">
              Colour
              <input
                type="color"
                value={colour}
                onChange={(e) =>
                  phone
                    ? onPhone({ color: e.target.value })
                    : style({ color: e.target.value })
                }
              />
            </label>
            <button
              type="button"
              className="cms-button cms-quiet"
              onClick={() =>
                style(phone ? { phone: undefined } : { size: 100, color: "" })
              }
            >
              {phone ? "Same as computer" : "Usual style"}
            </button>
          </div>
          {phone && (
            <PhoneControls
              picked={picked}
              look={look}
              onLook={onPhone}
              onUp={() => tell({ type: "cms-text-up" })}
            />
          )}
        </div>
      )}
      {phone && on && phoneChanges > 0 && rules && (
        <div className="cms-actions">
          <small>Changed on phones: {phoneChanges}</small>
          <button
            type="button"
            className="cms-button cms-quiet"
            onClick={() =>
              onRules(rules.map((r) => ({ ...r, phone: undefined })))
            }
          >
            Undo all phone changes
          </button>
        </div>
      )}
      {note && <small role="status">{note}</small>}
    </div>
  );
}
