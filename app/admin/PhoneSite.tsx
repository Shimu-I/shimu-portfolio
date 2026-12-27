import { groups, layouts, type PhoneOptions } from "@/lib/phone-options";
import Range from "./Range";

// Sizes and layouts for the whole site on a phone.
export default function PhoneSite({
  options,
  onChange,
}: {
  options: PhoneOptions;
  onChange: (options: PhoneOptions) => void;
}) {
  const set = (key: string, value?: number | string) => {
    const { [key]: _, ...rest } = options;
    onChange(value === undefined ? rest : { ...rest, [key]: value });
  };
  return (
    <div className="cms-textbox">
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
