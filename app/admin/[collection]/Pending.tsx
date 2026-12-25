import Link from "next/link";
import { discardAll, publishAll } from "./actions";

// Everything waiting to go live, with the button that sends it.
export default function Pending({
  collection,
  count,
}: {
  collection: string;
  count: number;
}) {
  return (
    <div className="cms-note cms-panel cms-actions">
      <span>
        {count} {count === 1 ? "entry has" : "entries have"} changes visitors
        cannot see yet.
      </span>
      <form action={publishAll.bind(null, collection)}>
        <button className="cms-button">Publish changes</button>
      </form>
      <Link
        href={`/admin/${collection}/preview`}
        className="cms-button cms-quiet"
      >
        Preview changes
      </Link>
      <form action={discardAll.bind(null, collection)}>
        <button className="cms-button cms-quiet">Discard changes</button>
      </form>
    </div>
  );
}
