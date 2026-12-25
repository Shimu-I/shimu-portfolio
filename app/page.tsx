import Link from "next/link";
import Channels from "@/components/Channels";
import Reveal from "@/components/Reveal";
import Stars from "@/components/Stars";
import {
  achievements,
  education,
  experience,
  hero,
  reference,
  tools,
} from "@/lib/content";
import { toolIcons } from "@/lib/tool-icons";
import "./home.css";

export default function Home() {
  return (
    <div className="home">
      <div className="hm-sky" aria-hidden="true" />
      <Stars />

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
          {hero.intro} <span>Machine Learning</span>, <span>Deep Learning</span>
          , and <span>AI</span>.
        </p>
        <ul className="hm-focus">
          {hero.focus.map(([name, icon]) => (
            <li key={name}>
              <span aria-hidden="true">{icon}</span>
              {name}
            </li>
          ))}
        </ul>
        <div className="hm-actions">
          <Link href="/projects" className="hm-button hm-primary">
            View Projects ↗
          </Link>
          <a href="/Jasmin-Sultana-Shimu-CV.pdf" download className="hm-button">
            ↓ Download CV
          </a>
        </div>
        <dl className="hm-stats">
          {hero.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
        <a className="hm-scroll" href="#education">
          Scroll to explore <span aria-hidden="true">↓</span>
        </a>
      </header>

      <Reveal id="education" title="Education">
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

      <Reveal id="experience" title="Experience">
        <ul className="hm-grid">
          {experience.map((x) => (
            <li key={x.place} className="hm-card">
              <small>{x.when}</small>
              <h3>{x.role}</h3>
              <p>{x.place}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal id="tools" title="Tools I have used">
        <div className="hm-grid hm-tools">
          {tools.map(([group, names]) => (
            <div key={group} className="hm-card">
              <h3>{group}</h3>
              <ul className="hm-pills">
                {names.map((name) => (
                  <li key={name}>
                    {toolIcons[name] ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d={toolIcons[name]} />
                      </svg>
                    ) : (
                      <span aria-hidden="true">✦</span>
                    )}
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal id="achievements" title="Achievements">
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

      <Reveal id="reference" title="Academic reference">
        <div className="hm-card hm-reference">
          <span aria-hidden="true">JN</span>
          <div>
            <h3>{reference.name}</h3>
            <p>{reference.role}</p>
            <p>{reference.place}</p>
          </div>
        </div>
      </Reveal>

      <Reveal id="interests" title="What I watch on YouTube">
        <Channels />
      </Reveal>
    </div>
  );
}
