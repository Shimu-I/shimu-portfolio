import { requireAdmin } from "@/lib/auth";
import { fail } from "@/lib/content-db";
import Shell from "../Shell";
import { deleteMessage, markMessage } from "./actions";

type Message = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  topic: string;
  body: string;
  read: boolean;
};

export default async function Messages() {
  const { db, email } = await requireAdmin();
  const { data, error } = await db
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  fail(error);
  const messages = (data ?? []) as Message[];
  const unread = messages.filter((m) => !m.read).length;
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });

  return (
    <Shell email={email} here="/admin/messages">
      <div className="cms-page">
        <h1>Messages</h1>
        <p>
          {messages.length === 0
            ? "Nothing yet. What visitors send from your contact form appears here."
            : `${unread} unread of ${messages.length}.`}
        </p>
        <ul className="cms-rows">
          {messages.map((m) => (
            <li
              key={m.id}
              className={"cms-panel cms-message" + (m.read ? "" : " cms-new")}
            >
              <div>
                <b>{m.name}</b> <small>{m.email}</small>
              </div>
              <small>
                {when.format(new Date(m.created_at))}
                {m.topic && ` · ${m.topic}`}
                {!m.read && " · New"}
              </small>
              <p>{m.body}</p>
              <div className="cms-actions">
                <a
                  className="cms-button"
                  href={`mailto:${m.email}?subject=${encodeURIComponent(
                    "Re: " + (m.topic || "your message"),
                  )}`}
                >
                  Reply by email
                </a>
                <form action={markMessage.bind(null, m.id, !m.read)}>
                  <button className="cms-button cms-quiet">
                    Mark as {m.read ? "unread" : "read"}
                  </button>
                </form>
                <details>
                  <summary className="cms-button cms-quiet">Delete</summary>
                  <form action={deleteMessage.bind(null, m.id)}>
                    <button className="cms-button">Yes, delete for good</button>
                  </form>
                </details>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
