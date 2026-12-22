import type { Metadata } from "next";
import { DM_Serif_Display, Ubuntu } from "next/font/google";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-ubuntu",
});
const serif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});
export const metadata: Metadata = {
  title: "Jasmin Sultana Shimu | Machine learning portfolio",
};
const links = [
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/cv", "CV"],
  ["/certificates", "Certificates"],
  ["/contact", "Contact"],
];
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${ubuntu.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <header>
          <nav aria-label="Main">
            <Link href="/" className="logo">
              JSS.
            </Link>
            {links.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
            <ThemeToggle />
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>
            Shimu · <a href="https://github.com/Shimu-I">GitHub</a> ·{" "}
            <Link href="/contact">Get in touch</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
