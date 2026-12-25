import HomeHero from "@/components/views/HomeHero";
import type { CSSProperties } from "react";
import type { Hero } from "@/lib/hero";
import Channels from "@/components/Channels";
import Journey from "@/components/Journey";
import Reveal from "@/components/Reveal";
import Snow from "@/components/Snow";
import Stars from "@/components/Stars";
import { achievements, education, reference } from "@/lib/content";
import Toolkit from "@/components/Toolkit";

// The Home page, shared by the live site and the admin preview.
export default function HomeView({ hero }: { hero: Hero }) {
  const sky: CSSProperties = {
    backgroundImage: hero.background
      ? `url(${JSON.stringify(hero.background)})`
      : "none",
  };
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

      <HomeHero hero={hero} />

      <Reveal
        id="education"
        tag="Education"
        title={
          <>
            My <em>education</em>
          </>
        }
        sub="Where I have studied and what I focused on."
      >
        <ol className="hm-timeline">
          {education.map((e) => (
            <li key={e.school} className="hm-card">
              <small>{e.when}</small>
              <h3>{e.school}</h3>
              <p>
                {e.degree}
                {e.result && <strong> · {e.result}</strong>}
              </p>
              {e.notes?.map((n) => (
                <p key={n}>{n}</p>
              ))}
              {e.courses && (
                <ul className="hm-pills" aria-label="Relevant courses">
                  {e.courses.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal
        id="experience"
        tag="Experience"
        title={
          <>
            Work <em>experience</em>
          </>
        }
        sub="Professional experience and continuous learning."
      >
        <Journey />
      </Reveal>

      <Reveal
        id="tools"
        tag="Toolkit"
        title={
          <>
            Tools I have <em>used</em>
          </>
        }
        sub="Technologies, frameworks and tools I have explored through learning and building."
      >
        <Toolkit />
      </Reveal>

      <Reveal
        id="achievements"
        tag="Achievements"
        title={
          <>
            My <em>achievements</em>
          </>
        }
        sub="Recognition from my time at university."
      >
        <ul className="hm-grid">
          {achievements.map((a) => (
            <li key={a.title} className="hm-flip" tabIndex={0}>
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
      </Reveal>

      <Reveal
        id="reference"
        tag="Reference"
        title={
          <>
            Academic <em>reference</em>
          </>
        }
        sub="A teacher who knows my work."
      >
        <div className="hm-card hm-reference">
          <span aria-hidden="true">JN</span>
          <div>
            <h3>{reference.name}</h3>
            <p>{reference.role}</p>
            <p>{reference.place}</p>
          </div>
        </div>
      </Reveal>

      <Reveal
        id="interests"
        tag="Interests"
        title={
          <>
            What I watch on <em>YouTube</em>
          </>
        }
        sub="The channels I learn from and enjoy."
      >
        <Channels />
      </Reveal>
    </div>
  );
}
