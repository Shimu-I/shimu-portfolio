import Link from "next/link";
import { ago, type Entry } from "@/lib/activity";
import Icon, { type IconName } from "./Icon";

// The name, logo and editor of each part of the site.
const parts: Record<string, [string, IconName, string]> = {
  projects: ["Projects", "projects", "/admin/projects"],
  certificates: ["Certificates", "certificates", "/admin/certificates"],
  hero: ["Hero", "hero", "/admin/hero"],
  home: ["Home Sections", "sections", "/admin/home"],
  custom: ["Your Own Sections", "own", "/admin/custom"],
  menu: ["Menu", "settings", "/admin/menu"],
  contact: ["Contact Details", "settings", "/admin/contact"],
  pages: ["Page Titles & Theme", "settings", "/admin/pages"],
  footer: ["Footer", "settings", "/admin/footer"],
  cv: ["CV File", "settings", "/admin/cv"],
  buttons: ["Project Buttons", "projects", "/admin/buttons"],
  styles: ["Text styles", "edit", "/admin/hero"],
  messages: ["Messages", "messages", "/admin/messages"],
  account: ["", "exit", "/admin"],
};
const single: Record<string, string> = {
  projects: "project",
  certificates: "certificate",
};

export default function Feed({
  entries,
  time,
}: {
  entries: Entry[];
  // how to write when it happened; "3 hours ago" if not given
  time?: (at: string) => string;
}) {
  if (entries.length === 0)
    return <p>Nothing yet. What you do will show here.</p>;
  return (
    <ul className="cms-feed">
      {entries.map((e) => {
        const [name, icon, page] = parts[e.area] ?? parts.account;
        const one = single[e.area];
        const text =
          one && e.title
            ? `${e.what} ${one}: ${e.title}`
            : e.area === "messages" || e.area === "account"
              ? e.what
              : `${e.what} ${name}`;
        // an entry that still exists opens itself
        const gone = e.what.startsWith("Deleted");
        const href = one && e.row_id && !gone ? `${page}/${e.row_id}` : page;
        return (
          <li key={e.id}>
            <span className={`cms-mark cms-k-${icon}`}>
              <Icon name={icon} />
            </span>
            <Link href={href}>{text}</Link>
            <time dateTime={e.at}>{time ? time(e.at) : ago(e.at)}</time>
          </li>
        );
      })}
    </ul>
  );
}
