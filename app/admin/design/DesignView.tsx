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

// Every page of the site, to design on a computer, a tablet or a phone.
export default function DesignView() {
  const [page, setPage] = useState<keyof typeof pages>("Home");
  return (
    <div className="cms-designing">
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
      <LivePreview design src={`/admin/${pages[page]}/preview?embed=1`} />
    </div>
  );
}
