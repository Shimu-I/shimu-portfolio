import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "./actions";

// Each area gets its own forms in a later step.
const areas = [
  ["Hero", "Badge, name, intro, chips, buttons and counters"],
  ["Home sections", "Education, experience, tools, achievements and more"],
  ["Projects", "Cards, tags, pictures and links"],
  ["Certificates", "Titles, issuers, pictures and credential links"],
  ["Site settings", "CV file, contact details, menu and footer"],
  ["Your own sections", "New sections and pages from ready-made blocks"],
  ["Messages", "What people send from the contact form"],
  ["Analytics", "Visitors, page views and project clicks"],
];

export default async function Admin() {
  const { email } = await requireAdmin();
  return (
    <>
      <header className="cms-bar">
        <b>
          JSS<span>.</span> Admin
        </b>
        <div>
          <Link href="/">View site</Link>
          <form action={signOut}>
            <button className="cms-button cms-quiet">Sign out</button>
          </form>
        </div>
      </header>
      <div className="cms-main">
        <h1>
          Your <em>portfolio</em>
        </h1>
        <p>Signed in as {email}. Only this account can make changes.</p>
        <ul className="cms-areas">
          {areas.map(([name, what]) => (
            <li key={name} className="cms-panel">
              <h2>{name}</h2>
              <p>{what}</p>
              <small>Coming soon</small>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
