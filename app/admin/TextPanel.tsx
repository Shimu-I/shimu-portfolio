"use client";
import { useEffect, useState, type RefObject } from "react";
import { groups, layouts, type View } from "@/lib/design";
import {
  largest,
  smallest,
  type Amount,
  type Look,
  type Rule,
} from "@/lib/styles";
import DesignPart from "./DesignPart";
import DesignSite from "./DesignSite";
import type { StyleWork } from "./useStyles";
import { publishStyles } from "./styles-actions";

const tabs = {
  whole: "Whole page",
  site: "Colours and fonts",
  part: "Picked part",
} as const;
type Tab = keyof typeof tabs;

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

// The controls for what was clicked in the preview: a piece of text, or with
// a view, any part of the page, changed on that kind of screen only.
export default function TextPanel({
  frame,
  view,
  open,
  work,
}: {
  frame: RefObject<HTMLIFrameElement | null>;
  // the kind of screen being designed; without one only words are edited
  view?: View;
  // start with editing on
  open: boolean;
  work: StyleWork;
}) {
  const { styles, changed, change } = work;
  const rules = styles?.rules;
  const [on, setOn] = useState(open);
  const [tab, setTab] = useState<Tab>("whole");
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
  const look = (view && rule?.[view]) ?? {};
  const onLook = (part: Look) =>
    view && style({ [view]: { ...look, ...part } });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the form is only there once drawn
    setHasForm(!!document.getElementById("cms-edit"));
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      if (e.origin !== location.origin) return;
      // the frame was loaded again
      if (e.data?.type === "cms-text-ready") {
        setPicked(null);
        tell({ type: "cms-text-mode", on, view: view ?? "" });
        if (styles) tell({ type: "cms-styles", styles });
      }
      if (e.data?.type === "cms-text") {
        const box = holding(e.data.words);
        setPicked(e.data);
        setTab("part");
        setNote("");
        // show the stars of accented words when the box is just this text
        setWords(
          box && flat(box.value) === flat(e.data.words)
            ? box.value
            : e.data.words,
        );
      }
      if (e.data?.type === "cms-look") onLook(e.data.part);
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  });

  useEffect(() => {
    tell({ type: "cms-text-mode", on, view: view ?? "" });
  });
  useEffect(() => {
    if (styles) tell({ type: "cms-styles", styles });
  });

  const size = rule?.size ?? 100;
  const changes = view
    ? (rules?.filter((r) => r[view]).length ?? 0) +
      Object.keys({ ...styles?.site, ...styles?.[view] }).length
    : 0;
  const screen = view === "phone" ? "phones" : "computers and tablets";

  // a whole card or section has too many words to edit in one box
  const writable =
    !!picked?.words &&
    (view ? hasForm && !/^(Box|Picture)/.test(picked.kind) : true);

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
            setTab("whole");
          }}
        >
          {view ? "Pick and edit" : "Edit text"}
        </button>
        {view && (
          <>
            {step("Undo", work.undo)}
            {step("Redo", work.redo)}
          </>
        )}
        {on && !view && !picked && (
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
            {view ? "Publish design" : "Publish text styles"}
          </button>
        )}
      </div>
      {view && (
        <div className="cms-menus" role="group" aria-label="What to change">
          {(Object.keys(tabs) as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              className="cms-button cms-quiet"
              aria-pressed={tab === t}
              onClick={() => {
                setTab(t);
                if (t === "part") setOn(true);
              }}
            >
              {tabs[t]}
            </button>
          ))}
        </div>
      )}
      {view && tab === "whole" && styles && (
        <DesignSite
          groups={groups[view]}
          layouts={layouts[view]}
          options={styles[view] ?? {}}
          onChange={(options) => change({ ...styles, [view]: options })}
        />
      )}
      {view && tab === "site" && styles && (
        <>
          <DesignSite
            groups={groups.site}
            options={styles.site ?? {}}
            onChange={(options) => change({ ...styles, site: options })}
          />
          <small>These change computers and phones alike.</small>
        </>
      )}
      {on && view && tab === "part" && !picked && (
        <small>
          Click anything in the preview: text, a picture, a button or a card.
          Changes show on {screen} only. Turn off “Pick and edit” to open menus
          and project windows.
        </small>
      )}
      {on && picked && (!view || tab === "part") && (
        <div className="cms-textbox">
          {view && (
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
              {view && (
                <small>Words change on computers and phones alike.</small>
              )}
            </>
          )}
          {view ? (
            <DesignPart
              view={view}
              picked={picked}
              look={{ size: rule?.size, ...look }}
              onLook={onLook}
              onUp={() => tell({ type: "cms-text-up" })}
              onReset={() => style({ [view]: undefined })}
              onCopy={() => {
                const other = view === "phone" ? "wide" : "phone";
                style({ [other]: look });
                setNote(
                  other === "phone"
                    ? "Phones have this look now too."
                    : "Computers have this look now too.",
                );
              }}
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
      {view && changes > 0 && styles && (
        <div className="cms-actions">
          <small>Changed: {changes}</small>
          <button
            type="button"
            className="cms-button cms-quiet"
            onClick={() =>
              change({
                ...styles,
                site: undefined,
                [view]: undefined,
                rules: styles.rules.map((r) => ({ ...r, [view]: undefined })),
              })
            }
          >
            Reset all of these
          </button>
        </div>
      )}
      {note && <small role="status">{note}</small>}
    </div>
  );
}
