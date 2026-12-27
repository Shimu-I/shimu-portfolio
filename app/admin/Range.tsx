// A slider with its value beside it.
export default function Range({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "px",
  onChange,
  onUsual,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  // there when it was changed, to go back to the usual value
  onUsual?: () => void;
}) {
  return (
    <div className="cms-range">
      <label>
        <span>{label}</span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </label>
      <output>
        {value}
        {unit}
      </output>
      <button
        type="button"
        aria-label={`Usual: ${label}`}
        title="Back to usual"
        disabled={!onUsual}
        onClick={onUsual}
      >
        ↺
      </button>
    </div>
  );
}
