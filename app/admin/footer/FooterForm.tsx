"use client";
import { startTransition, useActionState, useState } from "react";
import { cleanFooter, socialIcons, type Footer } from "@/lib/footer";
import { reorder } from "@/lib/reorder";
import LivePreview from "../LivePreview";
import Rows from "../Rows";
import { saveSetting } from "../settings-actions";
import { useLive } from "../useLive";
import ViewSwitch from "../ViewSwitch";

export default function FooterForm({
  saved,
  pages,
  children,
}: {
  saved: Footer;
  pages: { name: string; url: string }[];
  children?: React.ReactNode;
}) {
  const [footer, setFooter] = useState(saved);
  const [state, action, busy] = useActionState(
    saveSetting.bind(null, "footer"),
    { error: "" },
  );
  const live = useLive();
  const set = (part: Partial<Footer>) => setFooter((f) => ({ ...f, ...part }));
  const box = (key: "brand" | "text" | "note", label: string, long = false) => {
    const props = {
      value: footer[key],
      onChange: (e: { target: { value: string } }) =>
        set({ [key]: e.target.value }),
    };
    return (
      <label>
        {label}
        {long ? <textarea rows={3} {...props} /> : <input {...props} />}
      </label>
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
            <input type="hidden" name="value" value={JSON.stringify(footer)} />
            {box("brand", "Name in the corner")}
            {box("text", "Line under the name", true)}
            <Rows
              title="Link Columns"
              one="column"
              items={footer.columns}
              max={4}
              blank={{ title: "More", links: "" }}
              fields={[
                { key: "title", label: "Heading" },
                {
                  key: "links",
                  label: "Links, one per line: Name | address",
                  long: true,
                },
              ]}
              onChange={(columns) => set({ columns })}
            />
            <Rows
              title="Social Icons"
              one="icon"
              items={footer.socials}
              max={8}
              blank={{ kind: "Website", url: "https://" }}
              fields={[
                {
                  key: "kind",
                  label: "Icon",
                  options: Object.keys(socialIcons),
                },
                { key: "url", label: "Address" },
              ]}
              onChange={(socials) =>
                set({ socials: socials as Footer["socials"] })
              }
            />
            {box("note", "Bottom line")}
            <fieldset>
              <legend>Snow And Snowman</legend>
              <p>Tick the pages that have them at the end of the footer.</p>
              <div className="cms-checks">
                {pages.map(({ name, url }) => (
                  <label key={url} className="cms-check">
                    <input
                      type="checkbox"
                      checked={!footer.noSnow.includes(url)}
                      onChange={(e) =>
                        set({
                          noSnow: e.target.checked
                            ? footer.noSnow.filter((p) => p !== url)
                            : [...footer.noSnow, url],
                        })
                      }
                    />
                    {name}
                  </label>
                ))}
              </div>
              <div className="cms-actions">
                <button
                  type="button"
                  className="cms-button cms-quiet"
                  onClick={() => set({ noSnow: [] })}
                >
                  All pages
                </button>
                <button
                  type="button"
                  className="cms-button cms-quiet"
                  onClick={() => set({ noSnow: pages.map((p) => p.url) })}
                >
                  No pages
                </button>
              </div>
            </fieldset>
            <p className="cms-error" role="alert">
              {state.error}
            </p>
            <div className="cms-actions">
              {send("publish", "Publish")}
              {send("draft", "Save draft")}
              <button
                type="button"
                className="cms-button cms-quiet"
                onClick={() => setFooter(saved)}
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
            src="/admin/footer/preview?embed=1&drag=1"
            onMove={(key, from, to) => {
              if (key !== "columns" && key !== "socials") return;
              setFooter((f) => ({
                ...f,
                [key]: reorder<unknown>(f[key], Number(from), Number(to)),
              }));
            }}
            values={() => cleanFooter(footer).value}
          />
        )}
      </div>
    </>
  );
}
