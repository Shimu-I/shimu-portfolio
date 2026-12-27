import { cleanFooter } from "@/lib/footer";
import { fetchSetting } from "@/lib/supabase";
import FooterSnow from "./FooterSnow";
import FooterView from "./FooterView";

// `page` is for an admin preview: the public page it shows.
export default async function Footer({ page }: { page?: string }) {
  // it is on every page, so a database hiccup must not take the page down
  const stored = await fetchSetting("footer").catch(() => null);
  const footer = cleanFooter(stored).value;
  return (
    <FooterView footer={footer} still={!!page}>
      <FooterSnow noSnow={footer.noSnow} page={page} />
    </FooterView>
  );
}
