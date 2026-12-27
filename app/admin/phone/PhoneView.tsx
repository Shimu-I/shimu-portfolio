"use client";
import { useState } from "react";
import LivePreview from "../LivePreview";

const pages = {
  Home: "home",
  Projects: "projects",
  Certificates: "certificates",
  CV: "cv",
  Contact: "contact",
  Footer: "footer",
};

// Every page of the site as a phone shows it, to change on phones only.
export default function PhoneView() {
  const [page, setPage] = useState<keyof typeof pages>("Home");
  return (
    <>
      <div className="cms-actions cms-views" role="group" aria-label="Page">
        {(Object.keys(pages) as (keyof typeof pages)[]).map((name) => (
          <button
            key={name}
            type="button"
            className="cms-button cms-quiet"
            aria-pressed={name === page}
            onClick={() => setPage(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <LivePreview phone src={`/admin/${pages[page]}/preview?embed=1`} />
    </>
  );
}
