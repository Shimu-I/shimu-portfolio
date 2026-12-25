"use client";
import { useState, useTransition } from "react";
import { place } from "./actions";

// A list whose entries can be dragged into another order by their handle.
export default function Sortable({
  collection,
  items,
}: {
  collection: string;
  items: { id: string; title: string; content: React.ReactNode }[];
}) {
  const [dragged, setDragged] = useState<string | null>(null);
  const [busy, start] = useTransition();
  return (
    <ul className="cms-rows" aria-busy={busy}>
      {items.map((item) => (
        <li
          key={item.id}
          className={
            dragged === item.id ? "cms-panel cms-dragged" : "cms-panel"
          }
          onDragOver={(e) => dragged && e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragged) start(() => place(collection, dragged, item.id));
            setDragged(null);
          }}
        >
          <span
            className="cms-grip"
            draggable
            title={`Drag ${item.title}`}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", item.id);
              setDragged(item.id);
            }}
            onDragEnd={() => setDragged(null)}
          >
            ⠿
          </span>
          {item.content}
        </li>
      ))}
    </ul>
  );
}
