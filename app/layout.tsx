import type { Metadata } from "next";
import Chrome from "@/components/Chrome";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import PageSnow from "@/components/PageSnow";
import SiteSky from "@/components/SiteSky";
import Tracker from "@/components/Tracker";
import { getPages, getStyles } from "@/lib/site-server";
import { styleSheet } from "@/lib/styles";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { siteTitle, description } = await getPages();
  return { title: siteTitle, description };
}
const fonts =
  "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300..700;1,400;1,700&family=EB+Garamond:ital,wght@0,500;1,500&family=DM+Serif+Display:ital@0;1&display=swap";
// the admin's own screens stay dark; its previews look like the site
const themeScript = (first: string) =>
  `try{var p=location.pathname;document.documentElement.dataset.theme=/^\\/admin/.test(p)&&!/preview/.test(p)?"dark":sessionStorage.getItem("pf-theme")||"${first}"}catch(e){document.documentElement.dataset.theme="${first}"}`;
const snowScript = `try{document.documentElement.dataset.snow=localStorage.getItem("pf-snow")||"on"}catch(e){}`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ theme }, styles] = await Promise.all([getPages(), getStyles()]);
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link href={fonts} rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: themeScript(theme) }} />
        <script dangerouslySetInnerHTML={{ __html: snowScript }} />
        {/* sizes and colours chosen in the admin; cleaned before use */}
        <style
          id="cms-styles"
          dangerouslySetInnerHTML={{ __html: styleSheet(styles) }}
        />
      </head>
      <body>
        <Chrome>
          <Nav />
        </Chrome>
        <Tracker />
        <SiteSky />
        <main>{children}</main>
        <Chrome>
          <Footer />
          <PageSnow />
        </Chrome>
      </body>
    </html>
  );
}
