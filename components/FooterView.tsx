import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { links, socialIcons, type Footer } from "@/lib/footer";

// The footer itself, shared by the live site and the admin preview.
export default function FooterView({
  footer,
  still = false,
  children,
}: {
  footer: Footer;
  // in the admin, where public pages are not loaded ahead (see Header)
  still?: boolean;
  children?: ReactNode;
}) {
  const { brand, text, columns, note, socials } = footer;
  return (
    <footer role="contentinfo">
      {children}
      <div className="container">
        <div className="footer-grid">
          <div>
            <span className="footer-brand-logo">
              {brand}
              <span>.</span>
            </span>
            <p>{text}</p>
          </div>
          {columns.map((c, i) => (
            <div key={i} className="footer-col" data-drag={`columns:${i}`}>
              {/* small like an h5, but second in the page's order */}
              <h5 role="heading" aria-level={2}>
                {c.title}
              </h5>
              <ul>
                {links(c.links).map((l, n) => (
                  <li key={n}>
                    {l.url.startsWith("/") ? (
                      <Link href={l.url} prefetch={still ? false : null}>
                        {l.name}
                      </Link>
                    ) : (
                      <a href={l.url} target="_blank" rel="noopener">
                        {l.name}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p>
            {note.split("♥").map((part, i) => (
              <Fragment key={i}>
                {i > 0 && <span className="footer-heart">♥</span>}
                {part}
              </Fragment>
            ))}
          </p>
          <div className="footer-socials">
            {socials.map((s, i) => (
              <a
                key={i}
                href={s.url}
                target="_blank"
                rel="noopener"
                aria-label={s.kind}
                data-drag={`socials:${i}`}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d={socialIcons[s.kind]} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
