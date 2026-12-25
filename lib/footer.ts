// The footer on every public page. Edited at /admin/footer.
export const socialIcons = {
  GitHub:
    "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z",
  LinkedIn:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  YouTube:
    "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6z",
  Email:
    "M2 4h20a2 2 0 0 1 2 2v.4l-12 7-12-7V6a2 2 0 0 1 2-2zM0 8.7l12 7 12-7V18a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2z",
  Website:
    "M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm8.9 7h-3.6a18 18 0 0 0-1.6-4.2A10 10 0 0 1 20.9 7zM12 2.1c.8 1.2 1.9 2.9 2.4 4.9H9.6c.5-2 1.6-3.7 2.4-4.9zM2.3 15a10 10 0 0 1 0-6h3.9a22 22 0 0 0 0 6zm.8 2h3.6c.3 1.5.9 2.9 1.6 4.2A10 10 0 0 1 3.1 17zm3.6-10H3.1a10 10 0 0 1 5.2-4.2A18 18 0 0 0 6.7 7zM12 21.900c-.8-1.200-1.9-2.9-2.4-4.9h4.8c-.5 2-1.6 3.7-2.4 4.9zm2.700-6.900H9.3a19 19 0 0 1 0-6h5.4a19 19 0 0 1 0 6zm1 6.2c.7-1.3 1.3-2.7 1.6-4.2h3.6a10 10 0 0 1-5.2 4.2zm2.100-6.200a22 22 0 0 0 0-6h3.9a10 10 0 0 1 0 6z",
};
export type SocialKind = keyof typeof socialIcons;

export type Footer = {
  brand: string;
  text: string;
  // links are one per line, "Name | address"
  columns: { title: string; links: string }[];
  note: string;
  socials: { kind: SocialKind; url: string }[];
  // addresses of the pages without the snow and snowman; the others have it
  noSnow: string[];
};

// "/projects" for that page and for anything below it
export const pageOf = (path: string) =>
  path === "/index" ? "/" : `/${path.split("/")[1]}`;

export const defaultFooter: Footer = {
  brand: "Jasmin",
  text: "CSE student at UIU · Data Science & Machine Learning. Open to research and industry roles.",
  columns: [
    {
      title: "Navigate",
      links:
        "Home | /\nResearch | /projects\nProjects | /projects\nCV | /cv\nContact | /contact",
    },
    {
      title: "Research",
      links: "Academic Research | /projects\nFinal Year Thesis | /projects",
    },
  ],
  note: "© 2026 Jasmin Sultana Shimu · Built with ♥",
  socials: [
    { kind: "GitHub", url: "https://github.com/Shimu-I" },
    {
      kind: "LinkedIn",
      url: "https://www.linkedin.com/in/jasmin-sultana-shimu-i",
    },
  ],
  noSnow: [],
};

// A page of this site, a web address or an email address. Nothing else.
export const safe = (url: string) =>
  /^(\/(?![/\\])|https?:\/\/|mailto:)/i.test(url);

export function links(text: string) {
  return text.split("\n").flatMap((line) => {
    const at = line.lastIndexOf("|");
    const name = line.slice(0, at).trim();
    const url = line.slice(at + 1).trim();
    return at > 0 && name && safe(url) ? [{ name, url }] : [];
  });
}

// Makes anything that was typed or stored safe to draw.
export function cleanFooter(input: unknown): {
  value: Footer;
  error?: string;
} {
  const from = { ...defaultFooter, ...(input as Partial<Footer>) };
  const text = (v: unknown, max: number) =>
    String(v ?? "")
      .trim()
      .slice(0, max);
  const list = <T>(v: T[] | unknown, max: number) =>
    (Array.isArray(v) ? (v as T[]) : []).slice(0, max);
  let error: string | undefined;

  const columns = list<Footer["columns"][number]>(from.columns, 4).map((c) => {
    const typed = text(c?.links, 1000);
    const lines = typed.split("\n").filter((l) => l.trim());
    if (lines.length !== links(typed).length)
      error =
        "Write each link as Name | address. The address starts with /, https:// or mailto:";
    return { title: text(c?.title, 40), links: typed };
  });
  const socials = list<Footer["socials"][number]>(from.socials, 8).flatMap(
    (s) => {
      let url = text(s?.url, 300);
      const kind = Object.hasOwn(socialIcons, s?.kind) ? s.kind : "Website";
      if (kind === "Email" && /^[^\s:/]+@[^\s/]+$/.test(url))
        url = `mailto:${url}`;
      if (!url) return [];
      if (safe(url)) return [{ kind, url }];
      error = `The ${kind} address must start with https:// or mailto:`;
      return [];
    },
  );
  return {
    value: {
      brand: text(from.brand, 30),
      text: text(from.text, 300),
      columns,
      note: text(from.note, 150),
      socials,
      noSnow: [
        ...new Set(list<unknown>(from.noSnow, 50).map((p) => text(p, 60))),
      ].filter((p) => /^\/[\w-]*$/.test(p)),
    },
    error,
  };
}
