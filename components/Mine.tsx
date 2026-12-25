import Link from "next/link";
import { accent } from "@/components/accent";
import Reveal from "@/components/Reveal";
import { links } from "@/lib/footer";
import { commas } from "@/lib/home";
import { cardsOf, type OwnSection } from "@/lib/own";

// A section made in the admin. Whatever is left empty is not drawn.
export default function Mine({
  id,
  section: s,
}: {
  id: string;
  section: OwnSection;
}) {
  const cards = cardsOf(s.cards);
  const chips = commas(s.chips);
  const buttons = links(s.buttons);
  return (
    <Reveal id={id} tag={s.label} title={accent(s.title)} sub={s.sub}>
      <div className="own">
        {(s.text || s.picture) && (
          <div className={s.text && s.picture ? "own-pair" : "own-one"}>
            {s.text && (
              <div className="own-text">
                {s.text
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((l, i) => (
                    <p key={i}>{l}</p>
                  ))}
              </div>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element -- any address */}
            {s.picture && (
              <img className="own-picture" src={s.picture} alt="" />
            )}
          </div>
        )}
        {cards.length > 0 && (
          <ul className="own-cards">
            {cards.map((c, i) => (
              <li key={i} className="own-card">
                <h3>{c.title}</h3>
                {c.detail && <p>{c.detail}</p>}
                {c.url && <Link href={c.url}>Open ↗</Link>}
              </li>
            ))}
          </ul>
        )}
        {chips.length > 0 && (
          <ul className="own-chips">
            {chips.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        )}
        {buttons.length > 0 && (
          <div className="own-buttons">
            {buttons.map((b, i) => (
              <Link key={i} href={b.url} className="btn btn-primary">
                {b.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </Reveal>
  );
}
