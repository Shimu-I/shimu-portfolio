import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import Bar from "./Bar";

// Areas with a link can be edited. The others arrive in later steps.
const areas = [
  ["Projects", "Cards, tags, pictures and links", "/admin/projects"],
  ["Certificates", "Titles, issuers, pictures and PDFs", "/admin/certificates"],
  ["Hero", "Badge, name, intro, chips, buttons and counters"],
  ["Home sections", "Education, experience, tools, achievements and more"],
  ["Site settings", "CV file, contact details, menu and footer"],
  ["Your own sections", "New sections and pages from ready-made blocks"],
  ["Messages", "What people send from the contact form"],
  ["Analytics", "Visitors, page views and project clicks"],
];

export default async function Admin() {
  const { email } = await requireAdmin();
  return (
    <div className="cms">
      <Bar />
      <div className="cms-main">
        <h1>
          Your <em>portfolio</em>
        </h1>
        <p>Signed in as {email}. Only this account can make changes.</p>
        <ul className="cms-areas">
          {areas.map(([name, what, href]) => (
            <li key={name} className="cms-panel">
              <h2>{href ? <Link href={href}>{name} →</Link> : name}</h2>
              <p>{what}</p>
              {!href && <small>Coming soon</small>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
