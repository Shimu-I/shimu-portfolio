import type { Metadata } from "next";
import TextTool from "./TextTool";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin | Jasmin Sultana Shimu",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <TextTool />
    </>
  );
}
