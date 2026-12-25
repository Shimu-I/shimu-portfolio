// What can be edited in /admin, and what each form asks for.
export type Field = {
  name: string;
  label: string;
  kind: "text" | "long" | "link" | "choice" | "checks" | "picture" | "document";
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
        name: "summary",
        label: "Overview",
        kind: "long",
        hint: "A section left empty says Coming soon. Start a line with - for a bullet point.",
      },
      {
        name: "tech_stack",
        label: "Tech Stack",
        kind: "long",
        hint: "Left empty, the tags are listed",
      },
      { name: "problem", label: "Problem Statement", kind: "long" },
      { name: "solution", label: "Solution", kind: "long" },
      { name: "features", label: "Key Features", kind: "long" },
      { name: "limitations", label: "Limitations", kind: "long" },
      { name: "future_work", label: "Future Work", kind: "long" },
      { name: "outcome", label: "Outcome", kind: "long" },
      {
        name: "extra1_title",
        label: "Heading of section 9",
        kind: "text",
        hint: "Left empty: Challenges",
      },
      { name: "extra1", label: "Section 9 text", kind: "long" },
      {
        name: "extra2_title",
        label: "Heading of section 10",
        kind: "text",
        hint: "Left empty: What I Learned",
      },
      { name: "extra2", label: "Section 10 text", kind: "long" },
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
    collections[key].fields.map((f) => [f.name, String(row[f.name] ?? "")]),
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
