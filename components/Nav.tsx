import { ownLinks } from "@/lib/own";
import { getMenu, getOwn, getPages } from "@/lib/site-server";
import Header from "./Header";

// The menu bar, with what was published.
export default async function Nav() {
  const [menu, pages, own] = await Promise.all([
    getMenu(),
    getPages(),
    getOwn(),
  ]);
  // new pages and sections that asked to be in the menu
  const added = ownLinks(own).filter(
    (a) => !menu.links.some((l) => l.url === a.url),
  );
  return (
    <Header
      menu={{ ...menu, links: [...menu.links, ...added] }}
      theme={pages.theme}
    />
  );
}
