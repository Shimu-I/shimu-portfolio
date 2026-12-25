import Link from "next/link";
import Channels from "@/components/Channels";
import Journey from "@/components/Journey";
import Reveal from "@/components/Reveal";
import Snow from "@/components/Snow";
import Stars from "@/components/Stars";
import { achievements, education, hero, reference } from "@/lib/content";
import Toolkit from "@/components/Toolkit";
import "./home.css";

// Line icons for the focus pills and the two counts, in the same order.
const focusIcons = [
  "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v6M12 15v6M4.2 7.5l5.2 3M14.6 13.5l5.2 3M4.2 16.5l5.2-3M14.6 10.5l5.2-3",
  "M3 5h13v9H8l-4 3v-3H3zM16 9h5v9h-1v3l-4-3h-5v-4",
  "M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  "M14 4c3-1.5 6-1 6-1s.5 3-1 6l-6 7-5-5zM8 11H4l3-4h4M13 16v4l4-3v-4M6 16l-3 5 5-3",
];
const statIcons = [
  "M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",
  "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 15h9",
];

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

export default function Home() {
  return (
    <div className="home">
      <div className="hm-sky" aria-hidden="true" />
      <Stars />
      <Snow />

      <header className="hm-hero">
        <p className="hm-badge">
          <i />
          {hero.badge}
        </p>
        <h1>
          {hero.first} <em>{hero.last}</em>
        </h1>
        <p className="hm-line">
          A mind full of questions, ideas in motion,
          <br />
          and <span>AI</span> to explore them further.
        </p>
        <div className="hm-rule" aria-hidden="true">
          ✦
        </div>
        <p className="hm-intro">
          {hero.intro
            .split("**")
            .map((part, i) => (i % 2 ? <span key={i}>{part}</span> : part))}
        </p>
        <ul className="hm-focus">
          {hero.focus.map((name, i) => (
            <li key={name}>
              <Icon d={focusIcons[i]} />
              {name}
            </li>
          ))}
        </ul>
        <div className="hm-actions">
          <Link href="/projects" className="hm-button hm-primary">
            View Projects ↗
          </Link>
          <a href="/Jasmin-Sultana-Shimu-CV.pdf" download className="hm-button">
            <Icon d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14" />
            Download CV
          </a>
        </div>
        <dl className="hm-stats">
          {hero.stats.map((s, i) => (
            <div key={s.label}>
              <Icon d={statIcons[i]} />
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
        <a className="hm-scroll" href="#education">
          <span aria-hidden="true">↓</span> Scroll to explore
        </a>
      </header>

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
