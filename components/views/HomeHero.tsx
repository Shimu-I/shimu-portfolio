import Link from "next/link";
import { icons, type Hero } from "@/lib/hero";
import { shaped } from "@/lib/shape";

function Icon({ d }: { d: string }) {
  return (
    <svg
      className="hm-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

// Words between ** are highlighted; new lines are kept.
function rich(text: string) {
  return text.split("\n").map((line, l) => (
    <span key={l} className="hm-textline">
      {l > 0 && <br />}
      {line
        .split("**")
        .map((part, i) => (i % 2 ? <span key={i}>{part}</span> : part))}
    </span>
  ));
}

export default function HomeHero({
  hero,
  next,
}: {
  hero: Hero;
  // the first section below, for "Scroll to explore"
  next?: string;
}) {
  return (
    <header className="hm-hero">
      {hero.badge && (
        <p className="hm-badge">
          <i />
          {hero.badge}
        </p>
      )}
      <h1>
        {hero.first} <em>{hero.last}</em>
      </h1>
      {hero.tagline && <p className="hm-line">{rich(hero.tagline)}</p>}
      <div className="hm-rule" aria-hidden="true">
        ✦
      </div>
      {hero.intro && <p className="hm-intro">{rich(hero.intro)}</p>}
      <ul className="hm-focus">
        {hero.chips.map((c, i) => (
          <li key={i} data-drag={`chips:${i}`} {...shaped(c.shape)}>
            <Icon d={icons[c.icon]} />
            {c.name}
          </li>
        ))}
      </ul>
      <div className="hm-actions">
        {hero.buttons.map((b, i) => {
          const name =
            "hm-button" + (b.style === "filled" ? " hm-primary" : "");
          const drag = { "data-drag": `buttons:${i}`, ...shaped(b.shape) };
          if (/\.pdf($|\?)/i.test(b.link))
            return (
              <a key={i} href={b.link} download className={name} {...drag}>
                <Icon d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14" />
                {b.text}
              </a>
            );
          return b.link.startsWith("/") ? (
            <Link key={i} href={b.link} className={name} {...drag}>
              {b.text}
            </Link>
          ) : (
            <a
              key={i}
              href={b.link}
              target={b.link.startsWith("http") ? "_blank" : undefined}
              rel="noopener"
              className={name}
              {...drag}
            >
              {b.text}
            </a>
          );
        })}
      </div>
      <dl className="hm-stats">
        {hero.stats.map((s, i) => (
          <div key={i} data-drag={`stats:${i}`} {...shaped(s.shape)}>
            <Icon d={icons[s.icon]} />
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
      {next && (
        <a className="hm-scroll" href={`#${next}`}>
          <span aria-hidden="true">↓</span> Scroll to explore
        </a>
      )}
    </header>
  );
}
