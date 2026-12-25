"use client";
import { useEffect } from "react";
import { accent } from "@/components/accent";
import Page from "@/components/Page";
import { sendMessage } from "@/lib/send-message";
import {
  defaultContact,
  defaultPages,
  head as defaultHead,
  type Contact as Details,
  type Head,
} from "@/lib/site";

// the name at the end of a profile address
const last = (url: string) => url.replace(/\/+$/, "").split("/").pop();

export default function Contact({
  details = defaultContact,
  head = defaultHead(defaultPages, "contact"),
}: {
  details?: Details;
  head?: Head;
}) {
  const { email, linkedin, github, location, topics } = details;
  const [user, domain] = email.split("@");
  useEffect(() => {
    const $ = (id: string) => document.getElementById(id)!;
    const field = (id: string) => $(id) as HTMLInputElement;
    let type = "";
    // kept, because they are gone from the page by the time we clean up
    const chips = $("ct-chips");
    const send = $("ct-send");
    const pick = (b: HTMLElement) => {
      chips
        .querySelectorAll(".ct-chip")
        .forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      type = b.dataset.t!;
      $("ct-ml").textContent = b.dataset.p!.replace("\u2026", "");
      $("ct-route").textContent = "\u2192 Routing as: " + type;
    };
    const onChip = (e: Event) => {
      const b = (e.target as Element).closest<HTMLElement>(".ct-chip");
      if (b) pick(b);
    };
    chips.addEventListener("click", onChip);
    const first = chips.querySelector<HTMLElement>(".ct-chip");
    if (first) pick(first);
    const m = field("ct-m");
    const onInput = () => ($("ct-cnt").textContent = m.value.length + "/600");
    m.addEventListener("input", onInput);
    const cp = $("ct-cp");
    const onCopy = (e: Event) => {
      e.preventDefault();
      navigator.clipboard.writeText($("ct-em").textContent || "").then(
        () => {
          cp.textContent = "Copied \u2713";
          setTimeout(() => (cp.textContent = "Copy"), 1800);
        },
        () => (cp.textContent = "Select & copy"),
      );
    };
    cp.addEventListener("click", onCopy);
    const clock = () =>
      $("ct-clk") &&
      ($("ct-clk").textContent = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      }).format(new Date()));
    clock();
    const timer = setInterval(clock, 20000);
    const onSend = async () => {
      const [n, e, msg] = ["ct-n", "ct-e", "ct-m"].map((i) =>
        field(i).value.trim(),
      );
      const fb = $("ct-fb");
      const say = (t: string, color = "var(--sap3)") => {
        fb.textContent = t;
        fb.style.color = color;
      };
      const bad = (t: string) => say(t, "#ff8a8a");
      if (!n || !e) return bad("Please add your name and email.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
        return bad("Please enter a valid email address.");
      if (!msg) return bad("Please write a short message.");
      const done = () => {
        field("ct-m").value = "";
        onInput();
        say("\u2713 Message sent. I\u2019ll reply to your email.");
      };
      // a box people cannot see: only a script fills it in
      if (field("ct-web").value) return done();
      if (window.location.pathname.startsWith("/admin"))
        return say("This is the preview, so nothing was sent.");
      const button = send as HTMLButtonElement;
      button.disabled = true;
      say("Sending\u2026");
      const sent = await sendMessage(n, e, type, msg);
      button.disabled = false;
      if (sent) return done();
      // the old way, so that no message is lost
      window.location.href =
        `mailto:${email}?subject=` +
        encodeURIComponent((type ? type + " \u2014 " : "") + n) +
        "&body=" +
        encodeURIComponent(msg + "\n\n\u2014 " + n + "\n" + e);
      say("Opening your email app\u2026 if nothing opens, write to " + email);
    };
    send.addEventListener("click", onSend);
    return () => {
      chips.removeEventListener("click", onChip);
      m.removeEventListener("input", onInput);
      cp.removeEventListener("click", onCopy);
      send.removeEventListener("click", onSend);
      clearInterval(timer);
    };
  }, [email, topics, location]);
  return (
    <Page
      id="contact"
      tag={head.label}
      title={accent(head.heading)}
      intro={head.intro}
    >
      <div className="ct-main">
        <div className="ct-spot ct-left">
          {details.status && (
            <div className="ct-status">
              <i></i>
              {details.status}
            </div>
          )}
          <h2>{accent(details.heading)}</h2>
          <p>{details.text}</p>
          <div className="ct-links">
            <div className="ct-spot ct-link">
              <div className="ct-ic">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
              <div className="ct-lt">
                <small>Email</small>
                <b id="ct-em">
                  {user}
                  <wbr />@{domain}
                </b>
              </div>
              <button type="button" className="ct-cp" id="ct-cp">
                Copy
              </button>
            </div>
            {linkedin && (
              <a
                className="ct-spot ct-link"
                href={linkedin}
                target="_blank"
                rel="noopener"
              >
                <div className="ct-ic">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </div>
                <div className="ct-lt">
                  <small>LinkedIn</small>
                  <b>{last(linkedin)}</b>
                </div>
                <span className="ct-arr">↗</span>
              </a>
            )}
            {github && (
              <a
                className="ct-spot ct-link"
                href={github}
                target="_blank"
                rel="noopener"
              >
                <div className="ct-ic">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                </div>
                <div className="ct-lt">
                  <small>GitHub</small>
                  <b>{last(github)}</b>
                </div>
                <span className="ct-arr">↗</span>
              </a>
            )}
            {location && (
              <div className="ct-spot ct-link">
                <div className="ct-ic">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div className="ct-lt">
                  <small>Location</small>
                  <b>
                    {location} · <span id="ct-clk">--:--</span> local
                  </b>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="ct-spot ct-right">
          <h3>{details.formTitle}</h3>
          <p className="ct-sub">{details.formSub}</p>
          <div
            className="ct-chips"
            role="group"
            aria-label="Enquiry type"
            id="ct-chips"
          >
            {topics.map((t, i) => (
              <button
                key={i}
                type="button"
                className="ct-chip"
                aria-pressed={i === 0}
                data-t={t.subject}
                data-p={t.prompt}
                data-drag={`topics:${i}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="ct-route" id="ct-route"></div>
          <div className="ct-f">
            <input id="ct-n" placeholder=" " autoComplete="name" />
            <label htmlFor="ct-n">Your name</label>
          </div>
          <div className="ct-f">
            <input
              id="ct-e"
              type="email"
              placeholder=" "
              autoComplete="email"
            />
            <label htmlFor="ct-e">Your email</label>
          </div>
          <div className="ct-f ct-grow">
            <textarea id="ct-m" maxLength={600} placeholder=" "></textarea>
            <label htmlFor="ct-m" id="ct-ml">
              Message
            </label>
            <span className="ct-cnt" id="ct-cnt">
              0/600
            </span>
          </div>
          <input
            id="ct-web"
            className="ct-web"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          <button type="button" className="ct-send" id="ct-send">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
            Send message
          </button>
          <p className="ct-fb" id="ct-fb" role="status" aria-live="polite"></p>
        </div>
      </div>
    </Page>
  );
}
