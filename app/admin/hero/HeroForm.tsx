"use client";
import { startTransition, useActionState, useState } from "react";
import { MAX_FILE } from "@/lib/collections";
import { reorder } from "@/lib/reorder";
import { defaultHero, icons, shapeNames, type Hero } from "@/lib/hero";
import LivePreview from "../LivePreview";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";
import { saveSetting } from "../settings-actions";
import Rows from "../Rows";

const words = [
  ["badge", "Badge above your name", 1],
  ["first", "Name", 1],
  ["last", "Last name (shown large)", 1],
  ["tagline", "Subtitle", 2],
  ["intro", "Introduction", 5],
] as const;

const iconChoices = Object.keys(icons);

export default function HeroForm({
  hero: saved,
  children,
}: {
  hero: Hero;
  children?: React.ReactNode;
}) {
  const [hero, setHero] = useState(saved);
  const [picture, setPicture] = useState("");
  const [tooBig, setTooBig] = useState(false);
  const [state, action, busy] = useActionState(saveSetting.bind(null, "hero"), {
    error: "",
  });
  const live = useLive();
  const set = (part: Partial<Hero>) => setHero((h) => ({ ...h, ...part }));
  const snow = (part: Partial<Hero["snow"]>) =>
    set({ snow: { ...hero.snow, ...part } });

  const send = (intent: string) => (
    <button
      className={"cms-button" + (intent === "publish" ? "" : " cms-quiet")}
      name="intent"
      value={intent}
      disabled={busy || tooBig}
    >
      {intent === "publish"
        ? "Publish"
        : intent === "draft"
          ? "Save draft"
          : "Save and preview"}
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
            // Not `action=`, which would clear the chosen file after an error.
            onSubmit={(e) => {
              e.preventDefault();
              const by = (e.nativeEvent as SubmitEvent).submitter;
              const data = new FormData(e.currentTarget, by);
              startTransition(() => action(data));
            }}
          >
            <input type="hidden" name="value" value={JSON.stringify(hero)} />
            <fieldset>
              <legend>Words</legend>
              <small>Put **two stars** around words to highlight them.</small>
              {words.map(([key, label, rows]) => (
                <label key={key}>
                  {label}
                  {rows === 1 ? (
                    <input
                      value={hero[key]}
                      onChange={(e) => set({ [key]: e.target.value })}
                    />
                  ) : (
                    <textarea
                      rows={rows}
                      value={hero[key]}
                      onChange={(e) => set({ [key]: e.target.value })}
                    />
                  )}
                </label>
              ))}
            </fieldset>
            <Rows
              title="Chips"
              one="chip"
              items={hero.chips}
              max={12}
              blank={{ name: "New chip", icon: "chip" }}
              onChange={(chips) => set({ chips } as Partial<Hero>)}
              fields={[
                { key: "name", label: "Text" },
                { key: "icon", label: "Icon", options: iconChoices },
              ]}
            />
            <Rows
              title="Buttons"
              one="button"
              items={hero.buttons}
              max={4}
              blank={{ text: "New button", link: "/contact", style: "outline" }}
              onChange={(buttons) => set({ buttons } as Partial<Hero>)}
              fields={[
                { key: "text", label: "Text" },
                { key: "link", label: "Link" },
                {
                  key: "style",
                  label: "Style",
                  options: ["filled", "outline"],
                },
              ]}
            />
            <Rows
              title="Counters"
              one="counter"
              items={hero.stats}
              max={4}
              blank={{ value: "1", label: "New counter", icon: "code" }}
              onChange={(stats) => set({ stats } as Partial<Hero>)}
              fields={[
                { key: "value", label: "Number" },
                { key: "label", label: "Label" },
                { key: "icon", label: "Icon", options: iconChoices },
              ]}
            />
            <fieldset>
              <legend>Wallpaper</legend>
              <label>
                Picture address
                <input
                  value={hero.background}
                  onChange={(e) => set({ background: e.target.value })}
                />
              </label>
              <label className="cms-file">
                Or upload a picture (up to 4 MB)
                <input
                  type="file"
                  name="background__file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    setTooBig((file?.size ?? 0) > MAX_FILE);
                    setPicture(file ? URL.createObjectURL(file) : "");
                  }}
                />
              </label>
              <button
                type="button"
                className="cms-button cms-quiet"
                onClick={() => set({ background: defaultHero.background })}
              >
                Use the original wallpaper
              </button>
            </fieldset>
            <fieldset>
              <legend>Snowflakes</legend>
              <label className="cms-check">
                <input
                  type="checkbox"
                  checked={hero.snow.on}
                  onChange={(e) => snow({ on: e.target.checked })}
                />
                Snow falls on the home page
              </label>
              <div className="cms-pair">
                {(
                  [
                    ["amount", "How many", 0, 150],
                    ["smallest", "Smallest size", 6, 80],
                    ["largest", "Largest size", 6, 80],
                  ] as const
                ).map(([key, label, min, max]) => (
                  <label key={key}>
                    {label}: {hero.snow[key]}
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={hero.snow[key]}
                      onChange={(e) => snow({ [key]: Number(e.target.value) })}
                    />
                  </label>
                ))}
                <label>
                  Colour
                  <input
                    type="color"
                    value={hero.snow.color}
                    onChange={(e) => snow({ color: e.target.value })}
                  />
                </label>
              </div>
              <div className="cms-pair">
                {shapeNames.map((name, i) => (
                  <label key={name} className="cms-check">
                    <input
                      type="checkbox"
                      checked={hero.snow.shapes.includes(i)}
                      onChange={(e) =>
                        snow({
                          shapes: e.target.checked
                            ? [...hero.snow.shapes, i].sort()
                            : hero.snow.shapes.filter((n) => n !== i),
                        })
                      }
                    />
                    {name}
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="cms-error" role="alert">
              {tooBig ? "The picture is over 4 MB." : state.error}
            </p>
            <div className="cms-actions">
              {send("publish")}
              {send("draft")}
              <button
                type="reset"
                className="cms-button cms-quiet"
                onClick={() => {
                  setHero(saved);
                  setPicture("");
                  setTooBig(false);
                }}
              >
                Reset
              </button>
              {send("preview")}
            </div>
          </form>
          {children}
        </div>
        {live && (
          <LivePreview
            src="/admin/hero/preview?embed=1&drag=1"
            onMove={(list, from, to) => {
              if (list !== "chips" && list !== "buttons" && list !== "stats")
                return;
              setHero((h) => ({
                ...h,
                [list]: reorder<unknown>(h[list], Number(from), Number(to)),
              }));
            }}
            onShape={(list, key, shape) => {
              if (list !== "chips" && list !== "buttons" && list !== "stats")
                return;
              setHero((h) => ({
                ...h,
                [list]: (h[list] as object[]).map((item, i) =>
                  i === Number(key) ? { ...item, shape } : item,
                ),
              }));
            }}
            values={() => (picture ? { ...hero, background: picture } : hero)}
          />
        )}
      </div>
    </>
  );
}
