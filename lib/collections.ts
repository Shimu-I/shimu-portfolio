// What can be edited in /admin, and what each form asks for.
import { listOf, MAX_ITEMS, parseList, type ListName } from "./project-lists";
import { SCROLL_UNDER, WHOLE_SCROLL } from "./projects";
export type Field = {
  name: string;
  label: string;
  kind:
    | "text"
    | "long"
    | "link"
    | "choice"
    | "checks"
    | "picture"
    | "document"
    // any number of rows, each with a heading and its words
    | "list";
  // choices that are edited in the admin: the project buttons
  from?: "tabs" | "filters";
  required?: boolean;
  options?: string[];
  hint?: string;
};

export const collections = {
  projects: {
    label: "Projects",
    one: "project",
    path: "/projects",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      {
        name: "category",
        label: "Tab",
        kind: "choice",
        required: true,
        from: "tabs",
      },
      {
        name: "filters",
        label: "Filters",
        kind: "checks",
        from: "filters",
      },
      {
        name: "subtitle",
        label: "Line on the card",
        kind: "text",
        hint: "Left empty, the card shows the overview",
      },
      {
        name: "tags",
        label: "Tags",
        kind: "text",
        hint: "Separate with commas",
      },
      { name: "url", label: "Code link (View Code button)", kind: "link" },
      {
        name: "image",
        label: "Picture on the side of the card",
        kind: "picture",
      },
      {
        name: "label",
        label: "Small label in the Read More window",
        kind: "text",
        hint: "e.g. AI project",
      },
      {
        name: "demo_url",
        label: "Learn More link in the Read More window",
        kind: "link",
      },
      {
        name: "code_text",
        label: "Words on the code button in the Read More window",
        kind: "text",
        hint: "Left empty: View on GitHub",
      },
      {
        name: "more_text",
        label: "Words on the second button in the Read More window",
        kind: "text",
        hint: "Left empty: Learn More",
      },
      {
        name: "facts",
        label: "Facts under the title in the Read More window",
        kind: "list",
        hint: "Such as Status and Timeline. A fact left empty shows a sample; remove it to hide it.",
      },
      {
        name: "highlights",
        label: "Highlight tiles under the banner",
        kind: "list",
        hint: "A short word or number and a line under it, such as 52 and automated tests. With none, the standard tiles show.",
      },
      {
        name: "text_scroll",
        label: "Long section text",
        kind: "choice",
        options: [SCROLL_UNDER, WHOLE_SCROLL],
        hint: "Left empty, it scrolls under the tabs",
      },
      {
        name: "sections",
        label: "Sections of the Read More window",
        kind: "list",
        hint: "All show under Summary, and under the tab you name for each. Start a line with - for a bullet point, or write Frontend: React for a coloured row. An empty section shows sample text.",
      },
    ],
  },
  certificates: {
    label: "Certificates",
    one: "certificate",
    path: "/certificates",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "issuer", label: "Issued by", kind: "text" },
      { name: "issued", label: "Date", kind: "text", hint: "e.g. Dec 2026" },
      {
        name: "category",
        label: "Category",
        kind: "choice",
        options: [
          "Machine Learning",
          "Data Science",
          "Python",
          "AI & LLMs",
          "Research",
          "Development",
        ],
      },
      { name: "summary", label: "Short description", kind: "long" },
      { name: "url", label: "Credential link or PDF", kind: "document" },
      { name: "image", label: "Picture", kind: "picture" },
    ],
  },
} satisfies Record<
  string,
  { label: string; one: string; path: string; fields: Field[] }
>;

export type CollectionKey = keyof typeof collections;
export const isCollection = (key: string): key is CollectionKey =>
  Object.hasOwn(collections, key);

export type Values = Record<string, string>;
export type Row = Record<string, unknown> & {
  id: string;
  title: string;
  published: boolean;
};

export const MAX_FILE = 4 * 1024 * 1024;

// The stored values of a row, as the form shows them.
export const toValues = (
  key: CollectionKey,
  row: Record<string, unknown>,
): Values =>
  Object.fromEntries(
    (collections[key].fields as Field[]).map((f) => [
      f.name,
      f.kind === "list"
        ? JSON.stringify(listOf(f.name as ListName, row))
        : String(row[f.name] ?? ""),
    ]),
  );

// Returns what to store, or a message about what is wrong.
export function check(
  key: CollectionKey,
  values: Values,
): { row?: Record<string, string | null>; error?: string } {
  const row: Record<string, string | null> = {};
  for (const field of collections[key].fields as Field[]) {
    const value = (values[field.name] ?? "").trim();
    const error = (what: string) => ({ error: `${field.label} ${what}.` });
    if (field.required && !value) return error("is needed");
    if (field.kind === "list" && value) {
      const list = parseList(value) ?? [];
      if (field.name === "sections" && !list.length)
        return error("need at least one section");
      if (list.length > MAX_ITEMS) return error("have too many rows");
      if (list.some((x) => !x.name.trim()))
        return error("have a row without a heading");
      if (list.some((x) => x.name.length > 60 || x.text.length > 5000))
        return error("have a row that is too long");
      row[field.name] = JSON.stringify(list);
      continue;
    }
    if (value.length > (field.kind === "long" ? 5000 : 500))
      return error("is too long");
    if (value && field.options && !field.options.includes(value))
      return error("is not one of the choices");
    const isLink = ["link", "picture", "document"].includes(field.kind);
    if (value && isLink && !/^(https?:\/\/|\/(?![/\\]))/i.test(value))
      return error("must start with https://");
    // "summary" has an empty default in the database; the rest may be empty.
    row[field.name] = value || (field.name === "summary" ? "" : null);
  }
  return { row };
}

// Looks at the first bytes, so a renamed file cannot pass as a picture.
export function fileType(bytes: Uint8Array) {
  const head = String.fromCharCode(...bytes.slice(0, 12));
  if (head.startsWith("\x89PNG")) return { ext: "png", type: "image/png" };
  if (head.startsWith("\xff\xd8\xff"))
    return { ext: "jpg", type: "image/jpeg" };
  if (head.startsWith("GIF8")) return { ext: "gif", type: "image/gif" };
  if (head.startsWith("RIFF") && head.slice(8) === "WEBP")
    return { ext: "webp", type: "image/webp" };
  if (head.startsWith("%PDF")) return { ext: "pdf", type: "application/pdf" };
  return null;
}
