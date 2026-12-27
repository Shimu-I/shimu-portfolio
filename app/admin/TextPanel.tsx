"use client";
import { useEffect, useState, type RefObject } from "react";
import {
  largest,
  smallest,
  type Amount,
  type PhoneLook,
  type Rule,
} from "@/lib/styles";
import PhoneControls from "./PhoneControls";
import PhoneSite from "./PhoneSite";
import type { StyleWork } from "./useStyles";
import { publishStyles } from "./styles-actions";

export type Picked = {
  at: string;
  words: string;
  kind: string;
  now?: Partial<Record<Amount, number>>;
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
  work,
}: {
  frame: RefObject<HTMLIFrameElement | null>;
  phone: boolean;
  // start with editing on
  open: boolean;
  work: StyleWork;
}) {
  const { styles, changed, change } = work;
  const rules = styles?.rules;
  const [on, setOn] = useState(open);
  // the whole phone, or the part that was picked
  const [whole, setWhole] = useState(true);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [words, setWords] = useState("");
  const [note, setNote] = useState("");
  const [hasForm, setHasForm] = useState(true);

  const tell = (message: object) =>
    frame.current?.contentWindow?.postMessage(message, location.origin);

  const rule = rules?.find((r) => r.at === picked?.at);
  const style = (part: Partial<Rule>) => {
    if (!picked || !styles) return;
    const next = { at: picked.at, size: 100, color: "", ...rule, ...part };
    change({
      ...styles,
      rules: [...styles.rules.filter((r) => r.at !== picked.at), next],
    });
  };
  const look = rule?.phone ?? {};
  const onPhone = (part: PhoneLook) => style({ phone: { ...look, ...part } });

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
        if (styles) tell({ type: "cms-styles", styles });
      }
      if (e.data?.type === "cms-text") {
        const box = holding(e.data.words);
        setPicked(e.data);
        setWhole(false);
        setNote("");
        // show the stars of accented words when the box is just this text
        setWords(
          box && flat(box.value) === flat(e.data.words)
            ? box.value
            : e.data.words,
        );
      }
      if (e.data?.type === "cms-phone-look") onPhone(e.data.part);
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  });

  useEffect(() => {
    tell({ type: "cms-text-mode", on, phone });
  });
  useEffect(() => {
    if (styles) tell({ type: "cms-styles", styles });
  });

  const size = rule?.size ?? 100;
  const phoneChanges =
    (rules?.filter((r) => r.phone).length ?? 0) +
    Object.keys(styles?.phone ?? {}).length;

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

  const step = (name: string, go?: () => void) => (
    <button
      type="button"
      className="cms-button cms-quiet"
      disabled={!go}
      onClick={go}
    >
      {name}
    </button>
  );

  return (
    <div className="cms-text">
      {changed && styles && (
        <input
          type="hidden"
          name="styles"
          form="cms-edit"
          value={JSON.stringify(styles)}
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
            setWhole(true);
          }}
        >
          {phone ? "Edit phone view" : "Edit text"}
        </button>
        {phone && (
          <>
            {step("Undo", work.undo)}
            {step("Redo", work.redo)}
          </>
        )}
        {on && !phone && !picked && (
          <small>Click any text in the preview.</small>
        )}
        {!hasForm && changed && styles && (
          <button
            type="button"
            className="cms-button"
            onClick={async () => {
              await publishStyles(styles);
              work.published();
              setNote("Published. It is on your site now.");
            }}
          >
            {phone ? "Publish phone view" : "Publish text styles"}
          </button>
        )}
      </div>
      {phone && (
        <div className="cms-menus" role="group" aria-label="What to change">
          {[true, false].map((w) => (
            <button
              key={String(w)}
              type="button"
              className="cms-button cms-quiet"
              aria-pressed={whole === w}
              onClick={() => {
                setWhole(w);
                if (!w) setOn(true);
              }}
            >
              {w ? "Whole phone" : "Picked part"}
            </button>
          ))}
        </div>
      )}
      {phone && whole && styles && (
        <PhoneSite
          options={styles.phone ?? {}}
          onChange={(options) => change({ ...styles, phone: options })}
        />
      )}
      {on && phone && !whole && !picked && (
        <small>
          Click anything on the phone: text, a picture, a button or a card.
          Changes show on phones only. Turn off “Edit phone view” to open menus
          and project windows.
        </small>
      )}
      {on && picked && !(phone && whole) && (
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
          {phone ? (
            <PhoneControls
              picked={picked}
              look={{ size: rule?.size, ...look }}
              onLook={onPhone}
              onUp={() => tell({ type: "cms-text-up" })}
              onReset={() => style({ phone: undefined })}
            />
          ) : (
            <div className="cms-actions">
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
          )}
        </div>
      )}
      {phone && phoneChanges > 0 && styles && (
        <div className="cms-actions">
          <small>Changed on phones: {phoneChanges}</small>
          <button
            type="button"
            className="cms-button cms-quiet"
            onClick={() =>
              change({
                rules: styles.rules.map((r) => ({ ...r, phone: undefined })),
              })
            }
          >
            Reset all phone changes
          </button>
        </div>
      )}
      {note && <small role="status">{note}</small>}
    </div>
  );
}
