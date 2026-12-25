import { note } from "@/lib/activity";
import { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";

// Everything typed into the admin, as one file to keep. Pictures and PDFs are
// in it as links; visit counts are left out.
export async function GET() {
  const { db } = await requireAdmin();
  const tables = [
    "projects",
    "certificates",
    "settings",
    "drafts",
    "messages",
    "activity",
  ];
  const backup: Record<string, unknown> = { made: new Date().toISOString() };
  await Promise.all(
    tables.map(async (name) => {
      // the database hands out 1000 rows at a time
      const rows: unknown[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await db
          .from(name)
          .select("*")
          .range(from, from + 999);
        fail(error);
        rows.push(...data!);
        if (data!.length < 1000) break;
      }
      backup[name] = rows;
    }),
  );
  await note(db, "account", "Downloaded a backup");
  const day = String(backup.made).slice(0, 10);
  return new Response(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="portfolio-backup-${day}.json"`,
    },
  });
}
