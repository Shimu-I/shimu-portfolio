import { expect, test } from "vitest";
import { check, fileType, isCollection } from "../../lib/collections";

test("refuses unsafe links and missing titles", () => {
  const base = { title: "A", category: "software" };
  for (const url of ["javascript:alert(1)", "//evil.example", "/\\evil"])
    expect(check("projects", { ...base, url }).row).toBeUndefined();
  expect(check("projects", { ...base, title: " " }).error).toBeTruthy();
  expect(
    check("projects", { ...base, url: "https://example.com" }).row,
  ).toMatchObject({ title: "A", sections: null, image: null });
});

test("a project keeps at least one section, each with a heading", () => {
  const save = (sections: string) =>
    check("projects", { title: "A", category: "software", sections });
  expect(save("[]").error).toContain("at least one section");
  expect(save('[{"id":"x","name":" ","text":""}]').error).toContain("heading");
  expect(save('[{"id":"x","name":"Demo","text":""}]').row).toBeTruthy();
});

test("reads the file type from its contents", () => {
  const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  expect(fileType(bytes("%PDF-1.7"))?.ext).toBe("pdf");
  expect(fileType(bytes("RIFF0000WEBP"))?.ext).toBe("webp");
  expect(fileType(bytes("<svg onload=x>"))).toBeNull();
});

test("only knows the listed collections", () => {
  expect(isCollection("projects")).toBe(true);
  expect(isCollection("admins")).toBe(false);
  expect(isCollection("toString")).toBe(false);
});
