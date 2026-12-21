import type { Entry } from "@/lib/projects";

export default function EntryList({ items }: { items: Entry[] }) {
  if (items.length === 0) return <p>Nothing added yet.</p>;
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          {item.url ? (
            <a href={item.url}>{item.title}</a>
          ) : (
            <strong>{item.title}</strong>
          )}
          <p>{item.summary}</p>
        </li>
      ))}
    </ul>
  );
}
