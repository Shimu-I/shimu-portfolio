/* eslint-disable @next/next/no-img-element -- logos may come from any address */
import { commas, schoolLogo, type Home } from "@/lib/home";
import { shaped } from "@/lib/shape";

// "Oct 2022 – Present" with 2022 as large outlined artwork.
function When({ text, main }: { text: string; main: boolean }) {
  const parts = main && text.match(/^(.*?)(\d{4})\s*[–—-]\s*(.+)$/);
  if (!parts) return <p className="ed-when">{text}</p>;
  const [, month, year, end] = parts;
  return (
    <p className="ed-when ed-split">
      {month && <span>{month}</span>}
      <i data-art>{year}</i>
      <s> – </s>
      <b>{end}</b>
    </p>
  );
}

// "Major: Data Science" with the part after the colon in blue, if it is short.
function Note({ text }: { text: string }) {
  const colon = text.indexOf(":") + 1;
  const at = text.length - colon > 40 ? 0 : colon;
  return (
    <p>
      {text.slice(0, at)}
      {at ? <strong>{text.slice(at)}</strong> : text}
    </p>
  );
}

const initials = (name: string) =>
  (name.match(/\b\p{Lu}/gu) ?? []).join("").slice(0, 4);

// The first school is drawn large, the others smaller below it.
export default function Education({ entries }: { entries: Home["education"] }) {
  return (
    <ol className="ed-list">
      {entries.map((e, i) => {
        const logo = schoolLogo(e);
        const courses = commas(e.courses);
        const notes = e.notes.split("\n").filter((n) => n.trim());
        // the major belongs with the university and its courses
        const isMajor = (n: string) => /^\s*major\b/i.test(n);
        return (
          <li
            key={i}
            className={i ? "ed-item" : "ed-item ed-main"}
            data-initials={i ? undefined : initials(e.school)}
            data-drag={`education:${i}`}
            {...shaped(e.shape)}
          >
            <div className="ed-time">
              <When text={e.when} main={!i} />
              <p className="ed-degree">{e.degree}</p>
              {e.result && (
                <p>
                  <strong>{e.result}</strong>
                </p>
              )}
              {notes
                .filter((n) => !isMajor(n))
                .map((n, j) => (
                  <Note key={j} text={n} />
                ))}
            </div>
            {logo ? <img src={logo} alt="" loading="lazy" /> : <span />}
            <div className="ed-body">
              <h3>{e.school}</h3>
              {notes.filter(isMajor).map((n, j) => (
                <Note key={j} text={n} />
              ))}
              {courses.length > 0 && (
                <ul className="ed-courses" aria-label="Relevant courses">
                  {courses.map((c, j) => (
                    <li key={j}>{c}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
