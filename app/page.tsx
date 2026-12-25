import Page from "@/components/Page";
import { hero, sections } from "@/lib/content";

export default function Home() {
  return (
    <Page
      id="home"
      tag={hero.badge}
      title={
        <>
          Jasmin Sultana <em>Shimu</em>
        </>
      }
      intro={
        <>
          {hero.headline}
          <br />
          {hero.intro}
        </>
      }
    >
      <div className="ct-body ct-cards">
        {sections.map((section) => (
          <section key={section.title} className="ct-spot ct-panel">
            <h2>{section.title}</h2>
            <ul className="ct-list">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Page>
  );
}
