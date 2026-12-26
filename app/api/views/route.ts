import { badge } from "@/lib/badge";

// How many times the site's pages were opened, without the owner's.
export const GET = () => badge("portfolio views", "view_total");
