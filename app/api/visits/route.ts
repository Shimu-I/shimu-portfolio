import { badge } from "@/lib/badge";

// How many visits there were, one a day for each browser, without the owner's.
export const GET = () => badge("portfolio visits", "visit_total");
