import Link from "next/link";
import type { Certificate } from "@/components/CertificateGallery";
import CertificatesView from "@/components/views/CertificatesView";
import ProjectsView from "@/components/views/ProjectsView";
import { listDrafts, listRows, open, withDrafts } from "@/lib/content-db";
import type { ProjectRow } from "@/lib/projects";
import { publishAll } from "../actions";
import "../../../gallery.css";

// The public page as it would look with the unpublished changes.
export default async function Preview({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ id?: string }>;
}) {
  const { db, key } = await open((await params).collection);
  const { id } = await searchParams;
  const [rows, drafts] = await Promise.all([
    listRows(db, key),
    listDrafts(db, key),
  ]);
  const shown = withDrafts(rows, drafts).filter(
    (r) => !r.deleted && (r.published || r.id === id),
  );
  const editing = rows.some((r) => r.id === id);
  return (
    <>
      <div className="cms-preview">
        <span>Preview. Visitors cannot see this.</span>
        {rows.some((r) => drafts.has(r.id)) && (
          <form action={publishAll.bind(null, key)}>
            <button className="cms-button">Publish changes</button>
          </form>
        )}
        <Link
          href={editing ? `/admin/${key}/${id}` : `/admin/${key}`}
          className="cms-button cms-quiet"
        >
          Back to editing
        </Link>
      </div>
      {key === "projects" ? (
        <ProjectsView rows={shown as unknown as ProjectRow[]} />
      ) : (
        <CertificatesView items={shown as unknown as Certificate[]} />
      )}
    </>
  );
}
