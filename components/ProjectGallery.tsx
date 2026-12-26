"use client";
/* eslint-disable @next/next/no-img-element -- local artwork */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import type { Buttons, Project } from "@/lib/projects";
import GitHub from "./GitHub";
import ProjectWindow from "./ProjectWindow";

const number = (i: number) => String(i + 1).padStart(2, "0");

const icons: Record<string, string> = {
  research:
    "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3M7.5 15h9",
  ml: "M7 7h10v10H7zM9 3v2M15 3v2M9 19v2M15 19v2M3 9h2M3 15h2M19 9h2M19 15h2M10 11h4M10 13.5h2.5",
  vision:
    "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  software: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  thesis:
    "M12 4 1.5 9 12 14l10.5-5zM6 11.5V17c3.5 2.7 8.5 2.7 12 0v-5.5M22.5 9v6",
  others:
    "M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2zM12 12l8.5-4.8M12 12v9.5M12 12L3.5 7.2",
};

// The card leans towards the pointer.
function lean(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 2 - 1;
  const y = ((e.clientY - r.top) / r.height) * 2 - 1;
  e.currentTarget.style.setProperty("--x", x.toFixed(2));
  e.currentTarget.style.setProperty("--y", y.toFixed(2));
}
function rest(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--x", "0");
  e.currentTarget.style.setProperty("--y", "0");
}

const still = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(.2,.8,.2,1)";

// the move and scale that lay a box drawn at `at` over the box `over`
const onto = (over: DOMRect, at: DOMRect, zoom = 1) =>
  `translate(${(over.left - at.left) / zoom}px, ${(over.top - at.top) / zoom}px) ` +
  `scale(${over.width / at.width}, ${over.height / at.height})`;

export default function ProjectGallery({
  projects,
  buttons,
  focus,
  reading,
}: {
  projects: Project[];
  buttons: Buttons;
  // The entry being edited in the admin: its tab is shown.
  focus?: string | null;
  // and the Read More section being typed there
  reading?: { id: string; section: number } | null;
}) {
  const [picked, setTab] = useState<string | null>(null);
  const [wanted, setFilter] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  // opens and closes with the typing; visitors never pass `reading`
  const [followed, setFollowed] = useState<string | null>(null);
  const wantedId = reading?.id ?? null;
  if (wantedId !== followed) {
    setFollowed(wantedId);
    setOpen(wantedId);
  }
  const tab =
    buttons.tabs.find((t) => t.id === picked)?.id ??
    projects.find((p) => p.id === focus)?.tab ??
    buttons.open;
  // All six buttons always show. "All" lists the open tab; any other button
  // looks through every project, as the filters did before there were tabs.
  const filter = buttons.filters.some((f) => f.id === wanted) ? wanted : "";
  const matches = filter
    ? projects.filter((p) => p.filters.includes(filter))
    : projects.filter((p) => p.tab === tab);
  const chosen = matches.findIndex((p) => p.id === open);
  const shown = chosen >= 0 ? matches[chosen].id : null;

  // The cards move into a column and the chosen one grows into the window.
  const stage = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const before = useRef(new Map<string, DOMRect>());
  const scrolled = useRef<number | null>(null);
  const closing = useRef(false);
  // the heading and tabs glide when the page scrolls to make room
  const heads = useRef<[Element, number][]>([]);
  // the tab and filter on their way
  const next = useRef<[string, string] | null>(null);
  const arrived = useRef(false);
  const cards = () =>
    Array.from(grid.current!.querySelectorAll<HTMLElement>("article"));
  const remember = () => {
    const root = stage.current!.parentElement!;
    heads.current = [
      root.previousElementSibling,
      root.querySelector(".pj-tabs"),
    ].flatMap((el) =>
      el ? [[el, el.getBoundingClientRect().top] as [Element, number]] : [],
    );
    before.current = new Map(
      cards().map((c) => [c.dataset.id!, c.getBoundingClientRect()]),
    );
  };
  const show = async (id: string) => {
    if (id === shown || closing.current) return;
    // the open project fades away before the next one grows
    const box = stage.current!.querySelector<HTMLElement>(".pw");
    if (box && !still()) {
      closing.current = true;
      await box.animate(
        [
          { opacity: 1, translate: "0" },
          { opacity: 0, translate: "16px 0" },
        ],
        { duration: 180, easing: "ease-in", fill: "forwards" },
      ).finished;
      closing.current = false;
    }
    remember();
    setOpen(id);
  };
  const close = async () => {
    const box = stage.current!.querySelector<HTMLElement>(".pw");
    const card = cards().find((c) => c.dataset.id === shown);
    if (!box || closing.current) return;
    closing.current = true;
    if (card?.offsetParent && !still())
      await box.animate(
        [
          { transform: "none", opacity: 1 },
          {
            transformOrigin: "0 0",
            transform: onto(
              card.getBoundingClientRect(),
              box.getBoundingClientRect(),
            ),
            opacity: 0,
          },
        ],
        { duration: 320, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" },
      ).finished;
    closing.current = false;
    remember();
    setOpen(null);
  };

  // another tab or filter: the old cards fade out, the new ones rise in
  const turn = async (to: string, pick: string) => {
    // while they are still fading, the latest press wins
    const running = next.current !== null;
    const same = to === tab && pick === filter;
    if (!running && same) {
      if (shown) close();
      return;
    }
    next.current = [to, pick];
    if (running) return;
    const el = stage.current!;
    if (!still()) {
      // a card on its way out can't be opened
      el.style.pointerEvents = "none";
      await el.animate(
        [
          { opacity: 1, translate: "0" },
          { opacity: 0, translate: "0 12px" },
        ],
        { duration: 220, easing: "ease-in", fill: "forwards" },
      ).finished;
    }
    const [t, f] = next.current!;
    next.current = null;
    if (t === tab && f === filter) {
      // pressed back to where it was
      el.style.pointerEvents = "";
      el.getAnimations().forEach((a) => a.cancel());
      return;
    }
    heads.current = [];
    before.current = new Map();
    setTab(t);
    setFilter(f);
    setOpen(null);
  };
  useLayoutEffect(() => {
    stage.current!.style.pointerEvents = "";
    stage.current!.getAnimations().forEach((a) => a.cancel());
    // not on the first visit, which has the page's own entrance
    if (!arrived.current) {
      arrived.current = true;
      return;
    }
    if (still()) return;
    cards().forEach((c, i) =>
      c.animate(
        [
          { opacity: 0, translate: "0 22px" },
          { opacity: 1, translate: "0" },
        ],
        {
          duration: 460,
          delay: Math.min(i, 8) * 55,
          easing: ease,
          fill: "backwards",
        },
      ),
    );
  }, [tab, filter]);

  // the window fills the screen under the tabs, scrolling up only if it must
  const fit = (move: boolean) => {
    const el = stage.current!;
    const nav =
      parseFloat(getComputedStyle(el).getPropertyValue("--nav-h")) || 90;
    const tabs = el.parentElement!.querySelector<HTMLElement>(".pj-tabs")!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    // room for it with the tabs still showing under the menu bar
    const above = top - (tabs.getBoundingClientRect().top + window.scrollY);
    const most = window.innerHeight - nav - above - 20;
    const height = Math.max(
      360,
      Math.min(760, most, Math.max(window.innerHeight - top - 12, 560)),
    );
    el.style.setProperty("--stage", `${height}px`);
    // a resize never scrolls: phones resize as their address bar hides
    if (!move) return;
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    const y = narrow
      ? tabs.getBoundingClientRect().top + window.scrollY - nav - 8
      : Math.max(scrolled.current!, top + height + 12 - window.innerHeight);
    window.scrollTo({ top: y, behavior: "instant" });
  };

  useLayoutEffect(() => {
    if (shown) {
      scrolled.current ??= window.scrollY;
      fit(true);
    } else if (scrolled.current !== null) {
      // with nothing to carry across, scroll gently
      window.scrollTo({
        top: scrolled.current,
        behavior: before.current.size || still() ? "instant" : "smooth",
      });
      scrolled.current = null;
    }
    const list = grid.current!;
    const all = cards();
    const card = all.find((c) => c.dataset.id === shown);
    // the column stays where it was scrolled, unless the card is out of sight
    if (!card) list.scrollTop = 0;
    else {
      const at = card.offsetTop - all[0].offsetTop;
      const past = at + card.offsetHeight - list.clientHeight;
      if (list.scrollTop > at || list.scrollTop < past) list.scrollTop = at;
    }
    const from = before.current;
    before.current = new Map();
    if (!from.size || still()) return;
    for (const [el, top] of heads.current) {
      const dy = top - el.getBoundingClientRect().top;
      if (dy)
        el.animate([{ translate: `0 ${dy}px` }, { translate: "0" }], {
          duration: 520,
          easing: ease,
        });
    }
    const zoom = parseFloat(getComputedStyle(list).zoom) || 1;
    for (const c of all) {
      const a = from.get(c.dataset.id!);
      const b = c.getBoundingClientRect();
      if (!a || !b.width || (a.left === b.left && a.top === b.top)) continue;
      // on a phone the cards were not there to move from
      if (!a.width) {
        c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
        continue;
      }
      c.animate(
        [
          { transformOrigin: "0 0", transform: onto(a, b, zoom) },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 520, easing: ease },
      );
    }
    const box = stage.current!.querySelector<HTMLElement>(".pw");
    const start = shown ? from.get(shown) : undefined;
    if (box && start)
      box.animate(
        [
          {
            transformOrigin: "0 0",
            transform: onto(start, box.getBoundingClientRect()),
            opacity: 0,
          },
          { opacity: 1, offset: 0.4 },
          { transformOrigin: "0 0", transform: "none", opacity: 1 },
        ],
        { duration: 560, easing: ease },
      );
  }, [shown]);

  // Escape or a click on empty space brings the cards back.
  const dismiss = useRef(close);
  useEffect(() => {
    dismiss.current = close;
  });
  useEffect(() => {
    if (!shown) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && dismiss.current();
    const click = (e: Event) => {
      const at = e.target as Element;
      if (
        at.isConnected &&
        !at.closest(".pw, .pj-card, .pj-tabs, a, button, input, label, header")
      )
        dismiss.current();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("click", click);
    const resize = () => fit(false);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", click);
      window.removeEventListener("resize", resize);
    };
  }, [shown]);

  // anywhere on a card opens it, as its Read More button does
  const press = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest("a, button")) return;
    e.currentTarget
      .querySelector<HTMLButtonElement>(".pj-links button")!
      .click();
  };

  return (
    <div className={shown ? "ct-body pj pj-split" : "ct-body pj"}>
      <div className="pj-tabs" role="group" aria-label="Kind of project">
        {buttons.tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={!filter && t.id === tab}
            onClick={() => turn(t.id, "")}
            data-drag={`tabs:${i}`}
          >
            {t.name}
          </button>
        ))}
      </div>
      {buttons.filters.length > 0 && (
        <div className="pj-filters" role="group" aria-label="Filter projects">
          {[{ id: "", name: "All" }, ...buttons.filters].map((f, i) => (
            <button
              key={f.id}
              type="button"
              className="pj-chip"
              aria-pressed={f.id === filter}
              onClick={() => turn(tab, f.id)}
              // "All" stays first
              data-drag={i ? `filters:${i - 1}` : undefined}
            >
              {f.id && (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={icons[f.id] ?? icons.others} />
                </svg>
              )}
              {f.name}
            </button>
          ))}
          <span className="pj-fline" aria-hidden="true" />
        </div>
      )}
      <div className="pj-stage" ref={stage}>
        <div className="pj-grid" ref={grid}>
          {matches.map((p, i) => (
            <article
              key={p.id}
              data-id={p.id}
              aria-current={p.id === shown || undefined}
              onClick={press}
              className={p.photo ? "pj-card pj-photo" : "pj-card"}
              onPointerMove={lean}
              onPointerLeave={rest}
              data-drag={`cards:${p.id}`}
            >
              <div className="pj-panel" aria-hidden="true">
                <img src={p.image} alt="" />
                <div className="pj-fade" />
                <svg
                  className="pj-rim"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <path d="M32 0 L0 100" />
                  <path d="M100 0 L68 100" />
                </svg>
              </div>
              <div className="pj-body">
                <span className="pj-num" aria-hidden="true">
                  {number(i)}
                </span>
                <h2 className="pj-title">
                  {p.title}
                  <span className="pj-arrow" aria-hidden="true">
                    ↗
                  </span>
                </h2>
                <p className="pj-desc">{p.subtitle}</p>
                <ul className="pj-tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="pj-links">
                  {p.code && (
                    <a
                      href={p.code}
                      target="_blank"
                      rel="noopener"
                      data-track="project"
                      data-label={p.title}
                    >
                      <GitHub />
                      View Code
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => show(p.id)}
                    data-track="project"
                    data-label={p.title}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M7 4.5v15l12-7.5z" strokeLinejoin="round" />
                    </svg>
                    Read More
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {chosen >= 0 && (
          <ProjectWindow
            key={matches[chosen].id}
            project={matches[chosen]}
            number={number(chosen)}
            onClose={close}
            section={reading?.id === open ? reading?.section : undefined}
          />
        )}
      </div>
      {matches.length === 0 && <p className="ct-empty">Nothing here yet.</p>}
    </div>
  );
}
