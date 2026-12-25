// Sections and pages made in the admin, under "Your own sections". Every
// value is text, so the ordinary form rows can edit them.
import { safe } from "./footer";
import { sectionNames } from "./home";

export type OwnPage = {
  address: string;
  menu: string;
  label: string;
  heading: string;
  intro: string;
};

export type OwnSection = {
  // "home" or the address of one of the pages
  where: string;
  // on the Home page: "top", "end" or the section it follows
  after: string;
  show: string;
  menu: string;
  label: string;
  title: string;
  sub: string;
  text: string;
  picture: string;
  // one card per line: "Title | details | link"
  cards: string;
  // separated by commas
  chips: string;
  // one per line: "Name | address"
  buttons: string;
};

export type Own = { pages: OwnPage[]; sections: OwnSection[] };

export const defaultOwn: Own = { pages: [], sections: [] };

export const places = ["top", ...Object.keys(sectionNames), "end"];

// addresses the site already uses
const taken = [
  "admin",
  "api",
  "certificates",
  "contact",
  "cv",
  "home",
  "index",
  "logos",
  "projects",
  "samples",
  "youtube",
  "cms",
];

export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

export const cardsOf = (text: string) =>
  text.split("\n").flatMap((line) => {
    const [title = "", detail = "", url = ""] = line
      .split("|")
      .map((p) => p.trim());
    return title ? [{ title, detail, url: safe(url) ? url : "" }] : [];
  });

// The part of the Home page address that jumps to a section.
export function anchors(sections: OwnSection[]) {
  const used = new Set<string>();
  return sections.map((s) => {
    const base = `my-${slug(s.menu || s.title.replaceAll("*", "")) || "section"}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  });
}

// What these add to the menu bar.
export function ownLinks(own: Own) {
  const ids = anchors(own.sections);
  return [
    ...own.pages.map((p) => ({ label: p.menu, url: `/${p.address}` })),
    ...own.sections.map((s, i) => ({
      label: s.show === "yes" && s.where === "home" ? s.menu : "",
      url: `/#${ids[i]}`,
    })),
  ].filter((l) => l.label);
}

const safePicture = /^(https?:\/\/|\/(?![/\\]))/i;

export function cleanOwn(input: unknown): { value: Own; error?: string } {
  const from = { ...defaultOwn, ...(input as Partial<Own>) };
  let error: string | undefined;
  const text = (v: unknown, max: number) =>
    String(v ?? "")
      .trim()
      .slice(0, max);
  const rows = (v: unknown, max: number) =>
    (Array.isArray(v) ? v : []).slice(0, max) as Record<string, unknown>[];

  const addresses = new Set<string>();
  const pages = rows(from.pages, 10).flatMap((p) => {
    const menu = text(p?.menu, 24);
    const heading = text(p?.heading, 120);
    const address = slug(text(p?.address, 60) || menu || heading);
    if (!address) {
      error = "Give each new page a name or an address.";
      return [];
    }
    if (taken.includes(address) || addresses.has(address)) {
      error = `The address /${address} is already used. Choose another.`;
      return [];
    }
    addresses.add(address);
    return [
      {
        address,
        menu,
        label: text(p.label, 40) || menu,
        heading: heading || menu || address,
        intro: text(p.intro, 300),
      },
    ];
  });

  const sections = rows(from.sections, 24).map((s) => {
    const where = text(s?.where, 40) || "home";
    const lost = where !== "home" && !addresses.has(where);
    const after = text(s?.after, 20);
    const picture = text(s?.picture, 500);
    const cards = text(s?.cards, 3000);
    const buttons = text(s?.buttons, 600);
    if (picture && !safePicture.test(picture))
      error = "A picture address must start with / or https://";
    if (
      buttons
        .split("\n")
        .some((l) => l.trim() && !safe(l.slice(l.lastIndexOf("|") + 1).trim()))
    )
      error = "Write each button as Name | address (/page or https://...)";
    return {
      // its page was removed: kept, but not shown until placed again
      where: lost ? "home" : where,
      after: places.includes(after) ? after : "end",
      show: lost || s?.show === "no" ? "no" : "yes",
      menu: text(s?.menu, 24),
      label: text(s?.label, 40),
      title: text(s?.title, 120),
      sub: text(s?.sub, 300),
      text: text(s?.text, 3000),
      picture: safePicture.test(picture) ? picture : "",
      cards,
      chips: text(s?.chips, 1000),
      buttons,
    };
  });
  return { value: { pages, sections }, error };
}
