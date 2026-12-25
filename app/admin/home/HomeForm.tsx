"use client";
import { startTransition, useActionState, useState } from "react";
import { MAX_FILE } from "@/lib/collections";
import { reorder } from "@/lib/reorder";
import {
  shapeable,
  journeyIcons,
  lists,
  sectionNames,
  type Home,
  type Section,
} from "@/lib/home";
import LivePreview from "../LivePreview";
import Rows, { type Spec } from "../Rows";
import { saveSetting, upload } from "../settings-actions";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";

type List = keyof typeof lists;

// How each list is asked for, under the section it belongs to.
const forms: Record<
  List,
  { title: string; one: string; of: Section["id"]; fields: Spec[] }
> = {
  education: {
    title: "Education",
    one: "school",
    of: "education",
    fields: [
      { key: "school", label: "School" },
      { key: "degree", label: "Degree" },
      { key: "when", label: "Years" },
      { key: "result", label: "Result" },
      { key: "notes", label: "Notes, one per line", long: true },
      { key: "courses", label: "Courses, separated by commas", long: true },
      { key: "logo", label: "Logo", picture: true },
    ],
  },
  experience: {
    title: "Experience, newest first",
    one: "job",
    of: "experience",
    fields: [
      { key: "role", label: "Role" },
      { key: "place", label: "Place" },
      { key: "when", label: "Dates" },
      { key: "icon", label: "Icon", options: Object.keys(journeyIcons) },
      { key: "detail", label: "Details", long: true },
    ],
  },
  tools: {
    title: "Tool groups",
    one: "group",
    of: "tools",
    fields: [
      { key: "group", label: "Group name" },
      { key: "tab", label: "Short name on the tab" },
      { key: "about", label: "Description" },
      { key: "names", label: "Tools, separated by commas", long: true },
    ],
  },
  logos: {
    title: "Your own tool logos",
    one: "logo",
    of: "tools",
    fields: [
      { key: "name", label: "Tool name" },
      { key: "picture", label: "Picture", picture: true },
    ],
  },
  achievements: {
    title: "Achievements",
    one: "achievement",
    of: "achievements",
    fields: [
      { key: "icon", label: "Emoji" },
      { key: "title", label: "Title" },
      { key: "detail", label: "Details", long: true },
    ],
  },
  references: {
    title: "References",
    one: "reference",
    of: "reference",
    fields: [
      { key: "name", label: "Name" },
      { key: "initials", label: "Initials in the circle" },
      { key: "role", label: "Role" },
      { key: "place", label: "Department and university", long: true },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
    ],
  },
  channels: {
    title: "Channels",
    one: "channel",
    of: "interests",
    fields: [
      { key: "name", label: "Name" },
      { key: "handle", label: "YouTube handle, without @" },
      { key: "picture", label: "Picture", picture: true },
    ],
  },
};

export default function HomeForm({
  saved,
  children,
}: {
  saved: Home;
  children?: React.ReactNode;
}) {
  const [home, setHome] = useState(saved);
  // the section being worked on, which the preview scrolls to
  const [focus, setFocus] = useState("");
  const [problem, setProblem] = useState("");
  const [state, action, busy] = useActionState(saveSetting.bind(null, "home"), {
    error: "",
  });
  const live = useLive();
  const set = (part: object) => setHome((h) => ({ ...h, ...part }) as Home);

  const picture = async (file: File) => {
    if (file.size > MAX_FILE) {
      setProblem("The picture is over 4 MB.");
      return null;
    }
    const data = new FormData();
    data.set("file", file);
    const { url, error } = await upload("home", data);
    setProblem(error ?? "");
    return url ?? null;
  };

  const list = (key: List) => {
    const { title, one, of, fields } = forms[key];
    return (
      <div key={key} onFocus={() => setFocus(of)}>
        <Rows
          folded
          title={title}
          one={one}
          items={home[key] as Record<string, string>[]}
          max={lists[key].max}
          blank={Object.fromEntries(
            lists[key].keys.map((k) => [
              k,
              k === "icon" ? (key === "experience" ? "work" : "⭐") : "",
            ]),
          )}
          fields={fields}
          onPicture={picture}
          onChange={(items) => set({ [key]: items })}
        />
      </div>
    );
  };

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
            <input type="hidden" name="value" value={JSON.stringify(home)} />
            <Rows
              folded
              title="Section order and headings"
              one="section"
              items={home.sections as unknown as Record<string, string>[]}
              name={(s) => sectionNames[s.id as Section["id"]]}
              fields={[
                { key: "show", label: "Shown", options: ["yes", "no"] },
                { key: "tag", label: "Small label" },
                { key: "title", label: "Heading (**accent**)" },
                { key: "sub", label: "Line under it", long: true },
              ]}
              onChange={(sections) => set({ sections })}
            />
            {(Object.keys(forms) as List[]).map(list)}
            <label onFocus={() => setFocus("tools")}>
              Favourite tools, separated by commas
              <input
                value={home.favourites}
                onChange={(e) => set({ favourites: e.target.value })}
              />
            </label>
            <p className="cms-error" role="alert">
              {problem || state.error}
            </p>
            <div className="cms-actions">
              {send("publish", "Publish")}
              {send("draft", "Save draft")}
              <button
                type="button"
                className="cms-button cms-quiet"
                onClick={() => setHome(saved)}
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
            src="/admin/home/preview?embed=1&drag=1"
            onMove={(key, from, to) =>
              setHome((h) => {
                const list = h[key as List | "sections"];
                return Array.isArray(list)
                  ? ({
                      ...h,
                      [key]: reorder<unknown>(list, Number(from), Number(to)),
                    } as Home)
                  : h;
              })
            }
            onShape={(key, at, shape) => {
              if (!shapeable.includes(key)) return;
              const name = key as "education" | "achievements" | "references";
              setHome((h) => ({
                ...h,
                [name]: h[name].map((item, i) =>
                  i === Number(at) ? { ...item, shape } : item,
                ),
              }));
            }}
            values={() => ({ ...home, focus })}
          />
        )}
      </div>
    </>
  );
}
