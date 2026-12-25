import { hero, sections } from "@/lib/content";

export default function Home() {
  return (
    <div className="page active">
      <div className="container simple">
        <span className="tag">{hero.badge}</span>
        <h1>
          Jasmin Sultana <em>Shimu</em>
        </h1>
        <p className="text-xl">{hero.headline}</p>
        <p>{hero.intro}</p>
        {sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
