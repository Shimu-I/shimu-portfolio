// The menu bar, the contact details and the headings of each page. Edited
// under "Site settings" in the admin.
import { safe } from "./footer";

export type Menu = { logo: string; links: { label: string; url: string }[] };

export const defaultMenu: Menu = {
  logo: "JSS",
  links: [
    { label: "Home", url: "/" },
    { label: "Projects", url: "/projects" },
    { label: "CV", url: "/cv" },
    { label: "Certificates", url: "/certificates" },
    { label: "Contact", url: "/contact" },
  ],
};

export type Topic = { label: string; subject: string; prompt: string };

export const defaultContact = {
  status: "Open to opportunities",
  heading: "Let’s build something **intelligent** together.",
  text: "Actively seeking research positions, ML internships, and entry-level roles. Also happy to connect with potential graduate supervisors.",
  email: "jasmin8sultana8shimu@gmail.com",
  linkedin: "https://www.linkedin.com/in/jasmin-sultana-shimu-i",
  github: "https://github.com/Shimu-I",
  location: "Dhaka, Bangladesh",
  formTitle: "Send a message",
  formSub: "Pick what it’s about — the form adapts.",
  topics: [
    {
      label: "Research",
      subject: "Research Collaboration",
      prompt: "Tell me about the research idea or project…",
    },
    {
      label: "Job",
      subject: "Job Opportunity",
      prompt: "Tell me about the role and your team…",
    },
    {
      label: "Supervision",
      subject: "Graduate Supervision",
      prompt: "Tell me about your lab and the position…",
    },
    {
      label: "Just saying hi",
      subject: "General Enquiry",
      prompt: "What’s on your mind?",
    },
  ] as Topic[],
};
export type Contact = typeof defaultContact;

export const pageNames = ["projects", "cv", "certificates", "contact"] as const;
export type PageName = (typeof pageNames)[number];

const name = "Jasmin Sultana Shimu";
export const defaultPages = {
  siteTitle: `${name} | AI Research Portfolio`,
  description: `Data Science & Machine Learning portfolio of ${name}, CSE student at United International University.`,
  theme: "dark",
  projectsTab: `Projects | ${name}`,
  projectsLabel: "Projects",
  projectsHeading: "Research & **projects**",
  projectsIntro: "My research, software projects and undergraduate thesis.",
  cvTab: `CV | ${name}`,
  cvLabel: "CV",
  cvHeading: "Curriculum **Vitae**",
  cvIntro:
    "A concise summary of my education, research, technical skills, and projects.",
  certificatesTab: `Certificates | ${name}`,
  certificatesLabel: "Certificates",
  certificatesHeading: "My **certificates**",
  certificatesIntro: "Courses and training I have completed.",
  contactTab: `Contact | ${name}`,
  contactLabel: "Contact",
  contactHeading: "Let’s **connect**",
  contactIntro:
    "Whether you have a research role, collaboration, or just want to talk AI — I’d love to hear from you.",
};
export type Pages = typeof defaultPages;

export type Head = { label: string; heading: string; intro: string };
export const head = (pages: Pages, page: PageName): Head => ({
  label: pages[`${page}Label`],
  heading: pages[`${page}Heading`],
  intro: pages[`${page}Intro`],
});

const text = (v: unknown, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);
const list = <T>(v: unknown, max: number) =>
  (Array.isArray(v) ? (v as T[]) : []).slice(0, max);

export function cleanMenu(input: unknown): { value: Menu; error?: string } {
  const from = { ...defaultMenu, ...(input as Partial<Menu>) };
  let error: string | undefined;
  const links = list<Menu["links"][number]>(from.links, 8).flatMap((l) => {
    const label = text(l?.label, 24);
    const url = text(l?.url, 300);
    if (label && safe(url)) return [{ label, url }];
    error =
      "Each menu item needs a name and an address that starts with / or https://";
    return [];
  });
  return { value: { logo: text(from.logo, 12), links }, error };
}

export function cleanContact(input: unknown): {
  value: Contact;
  error?: string;
} {
  const from = { ...defaultContact, ...(input as Partial<Contact>) };
  let error: string | undefined;
  const web = (v: unknown) => {
    const url = text(v, 300);
    if (!url || /^https?:\/\//i.test(url)) return url;
    error = "The LinkedIn and GitHub addresses must start with https://";
    return "";
  };
  let email = text(from.email, 150);
  if (!/^[^\s@:/?]+@[^\s@:/?]+\.[^\s@:/?]+$/.test(email)) {
    error = "Enter the email address that should receive messages.";
    email = defaultContact.email;
  }
  return {
    value: {
      status: text(from.status, 60),
      heading: text(from.heading, 120),
      text: text(from.text, 400),
      email,
      linkedin: web(from.linkedin),
      github: web(from.github),
      location: text(from.location, 80),
      formTitle: text(from.formTitle, 60),
      formSub: text(from.formSub, 120),
      topics: list<Topic>(from.topics, 6).flatMap((t) => {
        const label = text(t?.label, 30);
        return label
          ? [
              {
                label,
                subject: text(t.subject, 60) || label,
                prompt: text(t.prompt, 100),
              },
            ]
          : [];
      }),
    },
    error,
  };
}

export function cleanPages(input: unknown): { value: Pages; error?: string } {
  const from = { ...defaultPages, ...(input as Partial<Pages>) };
  const value = { ...defaultPages };
  for (const key of Object.keys(value) as (keyof Pages)[])
    value[key] = text(from[key], 300);
  value.theme = value.theme === "light" ? "light" : "dark";
  // a page must have a name in the browser tab
  for (const key of ["siteTitle", ...pageNames.map((p) => `${p}Tab`)] as const)
    value[key as keyof Pages] ||= defaultPages[key as keyof Pages];
  return { value };
}
