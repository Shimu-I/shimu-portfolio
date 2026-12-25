import { getMenu, getPages } from "@/lib/site-server";
import Header from "./Header";

// The menu bar, with what was published.
export default async function Nav() {
  const [menu, pages] = await Promise.all([getMenu(), getPages()]);
  return <Header menu={menu} theme={pages.theme} />;
}
