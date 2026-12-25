import Contact from "@/components/Contact";
import { head } from "@/lib/site";
import { getContact, getPages } from "@/lib/site-server";

export async function generateMetadata() {
  return { title: (await getPages()).contactTab };
}
export const revalidate = 60;

export default async function Page() {
  const [contact, pages] = await Promise.all([getContact(), getPages()]);
  return <Contact details={contact} head={head(pages, "contact")} />;
}
