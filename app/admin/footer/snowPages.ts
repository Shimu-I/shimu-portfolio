import { getOwn } from "@/lib/site-server";

// Every page of the site that can have snow in its footer, also the ones made
// in the admin.
export async function snowPages() {
  const { pages } = await getOwn();
  return [
    { name: "Home", url: "/" },
    { name: "Projects", url: "/projects" },
    { name: "CV", url: "/cv" },
    { name: "Certificates", url: "/certificates" },
    { name: "Contact", url: "/contact" },
    ...pages.map((p) => ({
      name: p.menu || p.heading.replaceAll("*", ""),
      url: `/${p.address}`,
    })),
  ];
}
