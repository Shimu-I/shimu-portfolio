import type { Entry } from "@/lib/projects";

export default function EntryList({ items }: { items: Entry[] }) {
  if (items.length === 0) return <p className="ct-empty">Nothing added yet.</p>;
  return (
    <div className="ct-entries">
      {items.map((item) => {
        const body = (
          <>
            <div className="ct-lt">
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </div>
            {item.url && <span className="ct-arr">↗</span>}
          </>
        );
        return item.url ? (
          <a
            key={item.id}
            className="ct-spot ct-link"
            href={item.url}
            target="_blank"
            rel="noopener"
          >
            {body}
          </a>
        ) : (
          <div key={item.id} className="ct-spot ct-link">
            {body}
          </div>
        );
      })}
    </div>
  );
}
