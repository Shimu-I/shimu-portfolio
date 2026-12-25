import HomeHero from "@/components/views/HomeHero";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { Hero } from "@/lib/hero";
import Channels from "@/components/Channels";
import Journey from "@/components/Journey";
import Reveal from "@/components/Reveal";
import Snow from "@/components/Snow";
import Stars from "@/components/Stars";
import { commas, type Home, type SectionId } from "@/lib/home";
import { shaped } from "@/lib/shape";
import { accent } from "@/components/accent";
import Mine from "@/components/Mine";
import { anchors, type OwnSection } from "@/lib/own";
import Toolkit from "@/components/Toolkit";

const lines = (text: string) => text.split("\n").filter((l) => l.trim());

// The Home page, shared by the live site and the admin preview.
export default function HomeView({
  hero,
  home,
  own = [],
}: {
  hero: Hero;
  home: Home;
  own?: OwnSection[];
}) {
  const sky: CSSProperties = {
    backgroundImage: hero.background
      ? `url(${JSON.stringify(hero.background)})`
      : "none",
  };
  // What goes under each heading; a section with nothing in it is left out.
  const bodies: Record<SectionId, ReactNode> = {
    education: home.education.length > 0 && (
      <ol className="hm-timeline">
        {home.education.map((e, i) => (
          <li
            key={i}
            className="hm-card"
            data-drag={`education:${i}`}
            {...shaped(e.shape)}
          >
            <small>{e.when}</small>
            <h3>{e.school}</h3>
            <p>
              {e.degree}
              {e.result && <strong> · {e.result}</strong>}
            </p>
            {lines(e.notes).map((n, j) => (
              <p key={j}>{n}</p>
            ))}
            {e.courses && (
              <ul className="hm-pills" aria-label="Relevant courses">
                {commas(e.courses).map((c, j) => (
                  <li key={j}>{c}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    ),
    experience: home.experience.length > 0 && (
      <Journey
        key={JSON.stringify(home.experience)}
        entries={home.experience}
      />
    ),
    tools: home.tools.length > 0 && <Toolkit home={home} />,
    achievements: home.achievements.length > 0 && (
      <ul className="hm-grid">
        {home.achievements.map((a, i) => (
          <li
            key={i}
            className="hm-flip"
            tabIndex={0}
            data-drag={`achievements:${i}`}
            {...shaped(a.shape)}
          >
            <div>
              <div className="hm-card hm-front">
                <span aria-hidden="true">{a.icon}</span>
                <h3>{a.title}</h3>
              </div>
              <div className="hm-card hm-back">
                <p>{a.detail}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    ),
    reference:
      home.references.length > 0 &&
      home.references.map((r, i) => (
        <div
          key={i}
          className="hm-card hm-reference"
          data-drag={`references:${i}`}
          {...shaped(r.shape)}
        >
          <div className="hm-ref-side" aria-hidden="true">
            <span className="hm-ref-mark">{r.initials}</span>
          </div>
          <div className="hm-ref-body">
            <h3>{r.name}</h3>
            <p className="hm-ref-role">{r.role}</p>
            {lines(r.place).map((l, j) => (
              <p key={j}>{l}</p>
            ))}
            {(r.email || r.phone) && (
              <ul className="hm-ref-contact">
                {r.email && (
                  <li>
                    <a href={`mailto:${r.email}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 5h18v14H3zM3 7l9 6 9-6" />
                      </svg>
                      <span>
                        <small>Email</small>
                        {r.email}
                      </span>
                    </a>
                  </li>
                )}
                {r.phone && (
                  <li>
                    <a href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
                      </svg>
                      <span>
                        <small>Phone</small>
                        {r.phone}
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      )),
    interests: home.channels.length > 0 && (
      <Channels channels={home.channels} />
    ),
  };
  const shown = home.sections.filter((s) => s.show === "yes" && bodies[s.id]);
  // your own sections go where each one asked to be
  const ids = anchors(own);
  const mine = (place: string) =>
    own.map(
      (s, i) =>
        s.after === place &&
        s.where === "home" &&
        s.show === "yes" && <Mine key={ids[i]} id={ids[i]} section={s} />,
    );
  const first = own.findIndex(
    (s) => s.after === "top" && s.where === "home" && s.show === "yes",
  );

  return (
    <div className="home" data-no-snow={hero.snow.on ? undefined : true}>
      <div
        className="hm-sky"
        style={sky}
        // the supplied picture has its own light-theme twin
        data-default={hero.background === "/snow-sky.webp" || undefined}
        aria-hidden="true"
      />
      <Stars />
      {hero.snow.on && (
        <Snow key={JSON.stringify(hero.snow)} settings={hero.snow} />
      )}

      <HomeHero hero={hero} next={first < 0 ? shown[0]?.id : ids[first]} />

      {mine("top")}
      {home.sections.map((s) => (
        <Fragment key={s.id}>
          {shown.includes(s) && (
            <Reveal
              id={s.id}
              tag={s.tag}
              title={accent(s.title)}
              sub={s.sub}
              drag={`sections:${home.sections.indexOf(s)}`}
            >
              {bodies[s.id]}
            </Reveal>
          )}
          {mine(s.id)}
        </Fragment>
      ))}
      {mine("end")}
    </div>
  );
}
