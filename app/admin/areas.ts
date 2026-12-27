import type { IconName } from "./Icon";

// The parts of the site. One without a link shows as "Soon".
export type Area = {
  icon: IconName;
  name: string;
  what: string;
  href?: string;
};

export const areas: Area[] = [
  {
    icon: "hero",
    name: "Hero",
    what: "Name, intro, chips, buttons, background and snow.",
    href: "/admin/hero",
  },
  {
    icon: "sections",
    name: "Home Sections",
    what: "Education, experience, tools, reference and more.",
    href: "/admin/home",
  },
  {
    icon: "design",
    name: "Design",
    what: "Sizes, colours, fonts and layout, on computers and phones.",
    href: "/admin/design",
  },
  {
    icon: "projects",
    name: "Projects",
    what: "Add and manage your projects showcase.",
    href: "/admin/projects",
  },
  {
    icon: "certificates",
    name: "Certificates",
    what: "Manage your certificates and their files.",
    href: "/admin/certificates",
  },
  {
    icon: "settings",
    name: "Site Settings",
    what: "Menu, contact details, page titles, theme, CV and footer.",
    href: "/admin/menu",
  },
  {
    icon: "own",
    name: "Your Own Sections",
    what: "Create new sections and pages from blocks.",
    href: "/admin/custom",
  },
  {
    icon: "messages",
    name: "Messages",
    what: "Read what visitors send from your contact form.",
    href: "/admin/messages",
  },
  {
    icon: "analytics",
    name: "Analytics",
    what: "Track visitors, views and project clicks.",
    href: "/admin/analytics",
  },
];
