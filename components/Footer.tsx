import { cleanFooter } from "@/lib/footer";
import { fetchSetting } from "@/lib/supabase";
import FooterSnow from "./FooterSnow";
import FooterView from "./FooterView";

export default async function Footer() {
  // it is on every page, so a database hiccup must not take the page down
  const stored = await fetchSetting("footer").catch(() => null);
  const footer = cleanFooter(stored).value;
  return (
    <FooterView footer={footer}>
      <FooterSnow noSnow={footer.noSnow} />
    </FooterView>
  );
}
