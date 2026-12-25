import CvPage from "@/components/CvPage";
import { head } from "@/lib/site";
import { getPages } from "@/lib/site-server";

export async function generateMetadata() {
  return { title: (await getPages()).cvTab };
}
export const revalidate = 60;

export default async function Page() {
  return <CvPage head={head(await getPages(), "cv")} />;
}
