import CertificateGallery, {
  type Certificate,
} from "@/components/CertificateGallery";
import Page from "@/components/Page";

// The Certificates page, shared by the live site and the admin preview.
export default function CertificatesView({ items }: { items: Certificate[] }) {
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
