import type { Metadata } from "next";
import Chrome from "@/components/Chrome";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageSnow from "@/components/PageSnow";
import SiteSky from "@/components/SiteSky";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jasmin Sultana Shimu | AI Research Portfolio",
  description:
    "Data Science & Machine Learning portfolio of Jasmin Sultana Shimu, CSE student at United International University.",
};
const fonts =
  "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300..700;1,400&family=EB+Garamond:ital,wght@0,500;1,500&family=DM+Serif+Display:ital@0;1&display=swap";
const themeScript = `try{document.documentElement.dataset.theme=sessionStorage.getItem("pf-theme")||"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;
const snowScript = `try{document.documentElement.dataset.snow=localStorage.getItem("pf-snow")||"on"}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: snowScript }} />
      </head>
      <body>
        <Chrome>
          <Header />
        </Chrome>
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
