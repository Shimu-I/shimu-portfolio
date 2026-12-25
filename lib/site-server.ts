import { cleanOwn } from "./own";
import { cleanStyles } from "./styles";
import { cleanContact, cleanMenu, cleanPages } from "./site";
import { fetchSetting } from "./supabase";

// These are on every page, so a database hiccup must not take a page down.
const read = (name: string) => fetchSetting(name).catch(() => null);

export const getMenu = async () => cleanMenu(await read("menu")).value;
export const getContact = async () => cleanContact(await read("contact")).value;
export const getPages = async () => cleanPages(await read("pages")).value;
export const getOwn = async () => cleanOwn(await read("custom")).value;
export const getStyles = async () => cleanStyles(await read("styles")).value;
