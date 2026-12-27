import type { PhoneLook } from "@/lib/styles";
import type { Picked } from "./TextPanel";

const sides = { left: "Left", center: "Centre", right: "Right" } as const;

// Place, space and visibility on a phone, for what was picked there.
export default function PhoneControls({
  picked,
  look,
  onLook,
  onUp,
}: {
  picked: Picked;
  look: PhoneLook;
  onLook: (part: PhoneLook) => void;
  onUp: () => void;
}) {
  const top = look.top ?? picked.top;
  const button = (
    text: string,
    onClick: () => void,
    more: { pressed?: boolean; label?: string } = {},
  ) => (
    <button
      type="button"
      className="cms-button cms-quiet"
      aria-pressed={more.pressed}
      aria-label={more.label}
      onClick={onClick}
    >
      {text}
    </button>
  );
  return (
    <>
      <div className="cms-actions">
        <span>Space above</span>
        {button("−", () => onLook({ top: top - 4 }), { label: "Less space" })}
        <span>{top}px</span>
        {button("+", () => onLook({ top: top + 4 }), { label: "More space" })}
      </div>
      {/^(Text|Heading)$/.test(picked.kind) && (
        <div className="cms-actions" role="group" aria-label="Line up">
          <span>Line up</span>
          {(Object.keys(sides) as (keyof typeof sides)[]).map((side) => (
            <span key={side}>
              {button(sides[side], () => onLook({ align: side }), {
                pressed: look.align === side,
              })}
            </span>
          ))}
        </div>
      )}
      <div className="cms-actions">
        {button(
          look.hide ? "Show on phones" : "Hide on phones",
          () => onLook({ hide: look.hide ? undefined : true }),
          { pressed: !!look.hide },
        )}
        {picked.up && button("Pick the box around it", onUp)}
      </div>
    </>
  );
}
