import { notFound } from "next/navigation";
import OwnPageView from "@/components/OwnPageView";
import { getOwn, getPages } from "@/lib/site-server";
import "../own.css";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function find({ params }: Props) {
  const { slug } = await params;
  const own = await getOwn();
  return { own, page: own.pages.find((p) => p.address === slug) };
}

export async function generateMetadata(props: Props) {
  const { page } = await find(props);
  if (!page) return {};
  const { siteTitle } = await getPages();
  // "My page | Name", with the name the other tabs use
  const name = siteTitle.split("|")[0].trim();
  return { title: `${page.menu || page.label || page.address} | ${name}` };
}

export default async function Page(props: Props) {
  const { own, page } = await find(props);
  if (!page) notFound();
  return <OwnPageView page={page} own={own} />;
}
