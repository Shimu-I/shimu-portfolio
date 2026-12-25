"use client";
import { accent } from "@/components/accent";
import Page from "@/components/Page";
import { cleanPages, head, pageNames, type Pages } from "@/lib/site";
import { useValues } from "../../useValues";

// The top of each page, as it will look.
export default function LivePages({ pages: saved }: { pages: Pages }) {
  const pages = useValues(saved, cleanPages);
  return (
    <div className="cms-heads">
      {pageNames.map((p) => {
        const at = head(pages, p);
        return (
          <Page
            key={p}
            id={p}
            tag={at.label}
            title={accent(at.heading)}
            intro={at.intro}
          >
            {null}
          </Page>
        );
      })}
    </div>
  );
}
