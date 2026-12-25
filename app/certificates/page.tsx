import CertificateGallery, {
  type Certificate,
} from "@/components/CertificateGallery";
import Page from "@/components/Page";
import { fetchRows } from "@/lib/supabase";
import "../gallery.css";

export const metadata = { title: "Certificates | Jasmin Sultana Shimu" };
export const revalidate = 60;

export default async function Certificates() {
  const items = await fetchRows<Certificate>("certificates");
  return (
    <Page
      id="certificates"
      tag="Certificates"
      title={
        <>
          My <em>certificates</em>
        </>
      }
      intro="Courses and training I have completed."
    >
      <CertificateGallery items={items} />
    </Page>
  );
}
