"use client";
import { accent } from "@/components/accent";
import Mine from "@/components/Mine";
import Page from "@/components/Page";
import { anchors, type Own, type OwnPage } from "@/lib/own";

// A page made in the admin, shared by the live site and the preview.
export default function OwnPageView({
  page,
  own,
}: {
  page: OwnPage;
  own: Own;
}) {
  const ids = anchors(own.sections);
  return (
    <Page
      id={`my-page-${page.address}`}
      tag={page.label}
      title={accent(page.heading)}
      intro={page.intro}
    >
      <div className="own-page">
        {own.sections.map(
          (s, i) =>
            s.where === page.address &&
            s.show === "yes" && <Mine key={ids[i]} id={ids[i]} section={s} />,
        )}
      </div>
    </Page>
  );
}
