import { useState } from "react";
import type { View } from "@/lib/design";
import { looks } from "@/lib/design/looks";
import { limits, type Amount, type Look } from "@/lib/styles";
import Range from "./Range";
import type { Picked } from "./TextPanel";

const sides = { left: "Left", center: "Centre", right: "Right" } as const;
const weights = { 400: "Normal", 600: "Half bold", 700: "Bold" } as const;
const menus = ["Size", "Text", "Space", "Design", "Show"] as const;

// The menus for the part picked in the preview, on the kind of screen shown.
export default function DesignPart({
  view,
  picked,
  look,
  onLook,
  onUp,
  onReset,
  onCopy,
}: {
  view: View;
  picked: Picked;
  look: Look;
  onLook: (part: Look) => void;
  onUp: () => void;
  onReset: () => void;
  // gives the other kind of screen the same look
  onCopy: () => void;
}) {
  const [menu, setMenu] = useState<(typeof menus)[number]>("Size");
  const range = (key: Amount, label: string, unit = "px", step = 1) => (
    <Range
      label={label}
      value={look[key] ?? picked.now?.[key] ?? 0}
      min={limits[key][0]}
      max={limits[key][1]}
      step={step}
      unit={unit}
      onChange={(v) => onLook({ [key]: v })}
      onUsual={
        look[key] === undefined ? undefined : () => onLook({ [key]: undefined })
      }
    />
  );
  const button = (text: string, onClick: () => void, pressed?: boolean) => (
    <button
      key={text}
      type="button"
      className="cms-button cms-quiet"
      aria-pressed={pressed}
      onClick={onClick}
    >
      {text}
    </button>
  );
  const colour = (key: "color" | "back", label: string) => (
    <label className="cms-colour">
      {label}
      <input
        type="color"
        value={look[key] ?? "#4d8dff"}
        onChange={(e) => onLook({ [key]: e.target.value })}
      />
    </label>
  );
  return (
    <>
      <div className="cms-menus" role="group" aria-label="Menus">
        {menus.map((m) => button(m, () => setMenu(m), m === menu))}
      </div>
      {menu === "Size" && (
        <>
          {range("size", "Size", "%", 5)}
          {range("width", "Width", "%", 5)}
          <small>Or drag the blue handles in the preview.</small>
        </>
      )}
      {menu === "Text" && (
        <>
          <div className="cms-actions" role="group" aria-label="Line up">
            {(Object.keys(sides) as (keyof typeof sides)[]).map((side) =>
              button(
                sides[side],
                () => onLook({ align: side }),
                look.align === side,
              ),
            )}
          </div>
          <div className="cms-actions" role="group" aria-label="Thickness">
            {Object.entries(weights).map(([w, name]) =>
              button(
                name,
                () => onLook({ weight: Number(w) }),
                look.weight === Number(w),
              ),
            )}
          </div>
          <div className="cms-actions">
            {colour("color", "Text colour")}
            {look.color &&
              button("Usual colour", () => onLook({ color: undefined }))}
          </div>
        </>
      )}
      {menu === "Space" && (
        <>
          {range("top", "Space above")}
          {range("below", "Space below")}
          {range("pad", "Space inside")}
          {range("x", "Move sideways")}
          {range("y", "Move up or down")}
        </>
      )}
      {menu === "Design" && (
        <>
          <div className="cms-actions" role="group" aria-label="Looks">
            {Object.keys(looks).map((name) =>
              button(
                name,
                () => onLook({ look: look.look === name ? undefined : name }),
                look.look === name,
              ),
            )}
          </div>
          <div className="cms-actions">
            {colour("back", "Background")}
            {look.back &&
              button("Usual background", () => onLook({ back: undefined }))}
          </div>
          {range("round", "Rounded corners")}
          {range("solid", "How solid", "%", 5)}
          {range("turn", "Turn", "°")}
        </>
      )}
      {menu === "Show" && (
        <div className="cms-actions">
          {button(
            `${look.hide ? "Show" : "Hide"} on ${view === "phone" ? "phones" : "computers"}`,
            () => onLook({ hide: look.hide ? undefined : true }),
            !!look.hide,
          )}
        </div>
      )}
      <div className="cms-actions">
        {picked.up && button("Pick the box around it", onUp)}
        {button("Usual look", onReset)}
        {button(
          view === "phone" ? "Copy to computer" : "Copy to phone",
          onCopy,
        )}
      </div>
    </>
  );
}
