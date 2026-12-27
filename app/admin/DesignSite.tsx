import type { Group, Options } from "@/lib/design";
import Range from "./Range";

// Sliders, menus and colours for the whole site.
export default function DesignSite({
  groups,
  layouts,
  options,
  onChange,
}: {
  groups: Group[];
  // ready mixes to start from
  layouts?: Record<string, Options>;
  options: Options;
  onChange: (options: Options) => void;
}) {
  const set = (key: string, value?: number | string) => {
    const { [key]: _, ...rest } = options;
    onChange(value === undefined ? rest : { ...rest, [key]: value });
  };
  return (
    <div className="cms-textbox">
      {layouts && (
        <div className="cms-actions" role="group" aria-label="Ready layouts">
          {Object.keys(layouts).map((name) => (
            <button
              key={name}
              type="button"
              className="cms-button cms-quiet"
              onClick={() => onChange(layouts[name])}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      {groups.map((g, i) => (
        <details key={g.name} className="cms-fold" open={i === 0}>
          <summary>
            {g.name}
            {g.options.some((o) => o.key in options) && <small>Changed</small>}
          </summary>
          {g.options.map((o) =>
            "choices" in o ? (
              <label key={o.key} className="cms-pick">
                <span>{o.label}</span>
                <select
                  value={String(options[o.key] ?? Object.keys(o.choices)[0])}
                  onChange={(e) =>
                    set(
                      o.key,
                      o.choices[e.target.value] ? e.target.value : undefined,
                    )
                  }
                >
                  {Object.keys(o.choices).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            ) : "colour" in o ? (
              <div key={o.key} className="cms-actions">
                <label className="cms-colour">
                  <input
                    type="color"
                    value={String(options[o.key] ?? o.colour)}
                    onChange={(e) => set(o.key, e.target.value)}
                  />
                  {o.label}
                </label>
                {o.key in options && (
                  <button
                    type="button"
                    className="cms-button cms-quiet"
                    onClick={() => set(o.key)}
                  >
                    Usual colour
                  </button>
                )}
              </div>
            ) : (
              <Range
                key={o.key}
                label={o.label}
                value={Number(options[o.key] ?? o.usual)}
                min={o.min}
                max={o.max}
                step={o.step}
                unit={o.unit}
                onChange={(v) => set(o.key, v)}
                onUsual={o.key in options ? () => set(o.key) : undefined}
              />
            ),
          )}
        </details>
      ))}
    </div>
  );
}
