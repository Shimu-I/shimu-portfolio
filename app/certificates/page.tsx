import { head } from "@/lib/site";
import { getPages } from "@/lib/site-server";
import type { Certificate } from "@/components/CertificateGallery";
import CertificatesView from "@/components/views/CertificatesView";
import { fetchRows } from "@/lib/supabase";
import "../gallery.css";

export async function generateMetadata() {
  return { title: (await getPages()).certificatesTab };
}
export const revalidate = 60;

export default async function Certificates() {
  const began = Date.now();
  const items = await fetchRows<Certificate>("certificates");
  console.log(
    "DBG render",
    began,
    Date.now(),
    items.map((i) => i.title),
  );
  return (
    <CertificatesView
      head={head(await getPages(), "certificates")}
      items={items}
    />
  );
}
