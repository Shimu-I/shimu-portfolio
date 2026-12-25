import type { Certificate } from "@/components/CertificateGallery";
import CertificatesView from "@/components/views/CertificatesView";
import { fetchRows } from "@/lib/supabase";
import "../gallery.css";

export const metadata = { title: "Certificates | Jasmin Sultana Shimu" };
export const revalidate = 60;

export default async function Certificates() {
  return (
    <CertificatesView items={await fetchRows<Certificate>("certificates")} />
  );
}
