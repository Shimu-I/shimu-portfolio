import "server-only";
import type { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";
import { cleanHero, defaultHero } from "@/lib/hero";
import { cleanHome, defaultHome } from "@/lib/home";
import { cleanCv } from "@/lib/cv";
import { cleanStyles, defaultStyles } from "@/lib/styles";
import { cleanOwn, defaultOwn } from "@/lib/own";
import {
  cleanContact,
  cleanMenu,
  cleanPages,
  defaultContact,
  defaultMenu,
  defaultPages,
} from "@/lib/site";
import { cleanFooter, defaultFooter } from "@/lib/footer";
import { cleanButtons, defaultButtons } from "@/lib/projects";

type Db = Awaited<ReturnType<typeof requireAdmin>>["db"];

// The pieces of site content kept in the settings table.
export const settings = {
  hero: {
    // the public page that shows it
    page: "/",
    fallback: defaultHero as unknown,
    // the field that can be filled by choosing a file
    file: "background",
    clean: (input: unknown) => {
      const { hero, error } = cleanHero(input);
      return { value: hero as unknown, error };
    },
  },
  home: {
    page: "/",
    fallback: defaultHome as unknown,
    file: null,
    clean: cleanHome as (input: unknown) => { value: unknown; error?: string },
  },
  custom: {
    page: "/",
    everywhere: true,
    fallback: defaultOwn as unknown,
    file: null,
    clean: cleanOwn as (input: unknown) => { value: unknown; error?: string },
  },
  styles: {
    page: "/",
    everywhere: true,
    fallback: defaultStyles as unknown,
    file: null,
    clean: cleanStyles as (input: unknown) => {
      value: unknown;
      error?: string;
    },
  },
  menu: {
    page: "/",
    everywhere: true,
    fallback: defaultMenu as unknown,
    file: null,
    clean: cleanMenu as (input: unknown) => { value: unknown; error?: string },
  },
  contact: {
    page: "/contact",
    fallback: defaultContact as unknown,
    file: null,
    clean: cleanContact as (input: unknown) => {
      value: unknown;
      error?: string;
    },
  },
  pages: {
    page: "/",
    everywhere: true,
    fallback: defaultPages as unknown,
    file: null,
    clean: cleanPages as (input: unknown) => { value: unknown; error?: string },
  },
  cv: {
    page: "/cv",
    fallback: { file: "" } as unknown,
    file: "file",
    pdf: true,
    clean: cleanCv as (input: unknown) => { value: unknown; error?: string },
  },
  footer: {
    page: "/",
    // shown on every page, so publishing refreshes all of them
    everywhere: true,
    fallback: defaultFooter as unknown,
    file: null,
    clean: cleanFooter as (input: unknown) => {
      value: unknown;
      error?: string;
    },
  },
  buttons: {
    page: "/projects",
    fallback: defaultButtons as unknown,
    file: null,
    clean: cleanButtons as (input: unknown) => {
      value: unknown;
      error?: string;
    },
  },
};
export type SettingKey = keyof typeof settings;
export const isSetting = (key: string): key is SettingKey =>
  Object.hasOwn(settings, key);

export async function settingRow(db: Db, key: SettingKey) {
  const { data, error } = await db
    .from("settings")
    .select("id, value")
    .eq("key", key)
    .maybeSingle();
  fail(error);
  return data as { id: string; value: unknown } | null;
}

// The published value, and the unpublished changes if there are any.
export async function loadSetting(db: Db, key: SettingKey) {
  const row = await settingRow(db, key);
  return { row, draft: row ? await settingDraft(db, row.id) : undefined };
}

export async function settingDraft(db: Db, id: string) {
  const { data, error } = await db
    .from("drafts")
    .select("data")
    .eq("table_name", "settings")
    .eq("row_id", id)
    .maybeSingle();
  fail(error);
  return data?.data as unknown;
}
