import { setLive } from "./useLive";

export default function ViewSwitch({ live }: { live: boolean }) {
  return (
    <div className="cms-actions cms-views" role="group" aria-label="View">
      {[false, true].map((on) => (
        <button
          key={String(on)}
          type="button"
          className="cms-button cms-quiet"
          aria-pressed={live === on}
          onClick={() => setLive(on)}
        >
          {on ? "Live preview" : "Editor only"}
        </button>
      ))}
    </div>
  );
}
