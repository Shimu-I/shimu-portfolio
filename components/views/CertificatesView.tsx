import CertificateGallery, {
  type Certificate,
} from "@/components/CertificateGallery";
import Page from "@/components/Page";
import { accent } from "@/components/accent";
import { defaultPages, head as defaultHead, type Head } from "@/lib/site";

// The Certificates page, shared by the live site and the admin preview.
export default function CertificatesView({
  items,
  head = defaultHead(defaultPages, "certificates"),
}: {
  items: Certificate[];
  head?: Head;
}) {
  return (
    <Page
      id="certificates"
      tag={head.label}
      title={accent(head.heading)}
      intro={head.intro}
    >
      <CertificateGallery items={items} />
    </Page>
  );
}
