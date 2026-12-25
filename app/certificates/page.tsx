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
  return (
    <CertificatesView
      head={head(await getPages(), "certificates")}
      items={await fetchRows<Certificate>("certificates")}
    />
  );
}
