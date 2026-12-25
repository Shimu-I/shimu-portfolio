import Link from "next/link";
import { collections, type CollectionKey } from "@/lib/collections";
import { requireAdmin } from "@/lib/auth";
import { listRows } from "@/lib/content-db";
import Shell from "../Shell";

export default async function Search({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { db, email } = await requireAdmin();
  const q = String((await searchParams).q ?? "").trim();
  const found = [];
  for (const key of Object.keys(collections) as CollectionKey[])
    for (const row of await listRows(db, key))
      if (q && row.title.toLowerCase().includes(q.toLowerCase()))
        found.push({ key, row });
  return (
    <Shell email={email} here="/admin/search">
      <h1>Search</h1>
      <p className="cms-note">
        {q
          ? `${found.length} found for “${q}”.`
          : "Type a title in the box above."}
      </p>
      <ul className="cms-rows">
        {found.map(({ key, row }) => (
          <li key={row.id} className="cms-panel">
            <div>
              <h2>{row.title}</h2>
              <small>{collections[key].label}</small>
            </div>
            <Link
              href={`/admin/${key}/${row.id}`}
              className="cms-button cms-quiet"
            >
              Edit
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
