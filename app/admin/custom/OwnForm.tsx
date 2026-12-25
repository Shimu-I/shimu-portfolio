"use client";
import { startTransition, useActionState, useState } from "react";
import { MAX_FILE } from "@/lib/collections";
import { sectionNames } from "@/lib/home";
import { cleanOwn, places, type Own } from "@/lib/own";
import { reorder } from "@/lib/reorder";
import LivePreview from "../LivePreview";
import Rows from "../Rows";
import { saveSetting, upload } from "../settings-actions";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";

const blankPage = {
  address: "",
  menu: "New page",
  label: "",
  heading: "",
  intro: "",
};

export default function OwnForm({
  saved,
  children,
}: {
  saved: Own;
  children?: React.ReactNode;
}) {
  const [own, setOwn] = useState(saved);
  // the page being worked on, which the preview shows
  const [focus, setFocus] = useState("home");
  const [problem, setProblem] = useState("");
  const [state, action, busy] = useActionState(
    saveSetting.bind(null, "custom"),
    { error: "" },
  );
  const live = useLive();

  const picture = async (file: File) => {
    if (file.size > MAX_FILE) {
      setProblem("The picture is over 4 MB.");
      return null;
    }
    const data = new FormData();
    data.set("file", file);
    const { url, error } = await upload("custom", data);
    setProblem(error ?? "");
    return url ?? null;
  };

  // pages as they will be saved, with their addresses worked out
  const made = cleanOwn(own).value.pages.map((p) => p.address);
  const where = [
    "home",
    ...own.pages.map((p) => p.address).filter((a) => made.includes(a)),
  ];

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
            <input type="hidden" name="value" value={JSON.stringify(own)} />
            <Rows
              title="Your Pages"
              one="page"
              items={own.pages}
              max={10}
              blank={{
                ...blankPage,
                // an address of its own from the start
                address: `page-${own.pages.length + 1}`,
              }}
              fields={[
                { key: "menu", label: "Name in the menu bar" },
                { key: "address", label: "Address after the /" },
                { key: "label", label: "Small label" },
                { key: "heading", label: "Heading (**words** are blue)" },
                { key: "intro", label: "Line under the heading", long: true },
              ]}
              onChange={(pages) =>
                setOwn((o) => ({
                  pages,
                  // sections follow their page when its address is changed
                  sections:
                    pages.length === o.pages.length
                      ? o.sections.map((s) => {
                          const i = o.pages.findIndex(
                            (p) => p.address === s.where,
                          );
                          return i < 0 ? s : { ...s, where: pages[i].address };
                        })
                      : o.sections,
                }))
              }
            />
            <div
              onFocus={(e) => {
                const row = (e.target as Element).closest(".cms-row");
                const chosen =
                  row?.querySelector<HTMLSelectElement>("select")?.value;
                if (chosen) setFocus(chosen);
              }}
            >
              <Rows
                title="Your Sections"
                one="section"
                items={own.sections}
                max={24}
                name={(s) => s.title.replaceAll("*", "") || "New section"}
                blank={{
                  where: focus,
                  after: "end",
                  show: "yes",
                  menu: "",
                  label: "New",
                  title: "New **Section**",
                  sub: "",
                  text: "",
                  picture: "",
                  cards: "",
                  chips: "",
                  buttons: "",
                }}
                fields={[
                  { key: "where", label: "On which page", options: where },
                  {
                    key: "after",
                    label: "On Home, put it after",
                    options: places,
                  },
                  { key: "show", label: "Shown", options: ["yes", "no"] },
                  {
                    key: "menu",
                    label: "Name in the menu bar (empty: not in it)",
                  },
                  { key: "label", label: "Small label" },
                  { key: "title", label: "Heading (**words** are blue)" },
                  { key: "sub", label: "Line under it", long: true },
                  { key: "text", label: "Text", long: true },
                  { key: "picture", label: "Picture", picture: true },
                  {
                    key: "cards",
                    label: "Cards, one per line: Title | details | link",
                    long: true,
                  },
                  {
                    key: "chips",
                    label: "Chips, separated by commas",
                    long: true,
                  },
                  {
                    key: "buttons",
                    label: "Buttons, one per line: Name | address",
                    long: true,
                  },
                ]}
                onPicture={picture}
                onChange={(sections) => setOwn((o) => ({ ...o, sections }))}
              />
            </div>
            <small>
              Home sections after “top”, “end” or one of:{" "}
              {Object.values(sectionNames).join(", ")}. To order your own, drag
              them.
            </small>
            <p className="cms-error" role="alert">
              {problem || state.error}
            </p>
            <div className="cms-actions">
              {send("publish", "Publish")}
              {send("draft", "Save draft")}
              <button
                type="button"
                className="cms-button cms-quiet"
                onClick={() => setOwn(saved)}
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
            src="/admin/custom/preview?embed=1"
            onMove={(key, from, to) => {
              if (key !== "sections") return;
              setOwn((o) => ({
                ...o,
                sections: reorder(o.sections, Number(from), Number(to)),
              }));
            }}
            values={() => ({ ...own, focus })}
          />
        )}
      </div>
    </>
  );
}
