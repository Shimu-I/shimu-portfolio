import Link from "next/link";
import { defaultHero as owner } from "@/lib/hero";
import { signOut } from "./actions";
import { areas } from "./areas";
import Icon, { type IconName } from "./Icon";
import Fresh from "./Fresh";
import MenuLink from "./MenuLink";
import Opening from "./Opening";

// when the server made this page
const now = () => Date.now();

// The sidebar and top bar around every admin page.
export default function Shell({
  email,
  here,
  children,
}: {
  email: string;
  here: string;
  children: React.ReactNode;
}) {
  const item = (icon: IconName, name: string, href?: string) =>
    href ? (
      <MenuLink
        key={name}
        href={href}
        className={`cms-item cms-k-${icon}`}
        aria-current={href === here ? "page" : undefined}
      >
        <Icon name={icon} />
        {name}
        <Opening />
      </MenuLink>
    ) : (
      <span key={name} className={`cms-item cms-later cms-k-${icon}`}>
        <Icon name={icon} />
        {name}
        <small>Soon</small>
      </span>
    );
  // the section being worked on lends the whole page its colour
  const at =
    here === "/admin/activity"
      ? "activity"
      : (areas.find((a) => a.href === here)?.icon ?? "dashboard");
  return (
    <div className={`cms cms-shell cms-k-${at}`}>
      <Fresh at={now()} />
      <aside className="cms-side">
        <Link href="/admin" className="cms-brand">
          <b>
            JSS<span>.</span>
          </b>
          Admin Panel
        </Link>
        <nav aria-label="Admin">
          {item("dashboard", "Dashboard", "/admin")}
          {areas.map((a) => item(a.icon, a.name, a.href))}
          {item("activity", "Activity", "/admin/activity")}
        </nav>
        <div className="cms-who">
          <span aria-hidden="true">{owner.first[0]}</span>
          <div>
            <b>
              {owner.first} {owner.last}
            </b>
            <small>Signed in as {email}</small>
          </div>
        </div>
      </aside>
      <div className="cms-body">
        <header className="cms-top">
          <form action="/admin/search" role="search">
            <Icon name="search" />
            <input
              name="q"
              type="search"
              aria-label="Search your content"
              placeholder="Search projects and certificates"
            />
          </form>
          <Link href="/" className="cms-button cms-quiet">
            <Icon name="out" />
            View site
          </Link>
          <form action={signOut}>
            <button className="cms-button">
              <Icon name="exit" />
              Sign out
            </button>
          </form>
        </header>
        <div className="cms-main">{children}</div>
      </div>
    </div>
  );
}
