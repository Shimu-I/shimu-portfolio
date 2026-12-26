// A stand-in for Supabase with two accounts, so the login can be tested
// without the real project. Only the admin is in the admins table.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const users = {
  "admin@example.com": { id: "00000000-0000-4000-8000-00000000000a" },
  "stranger@example.com": { id: "00000000-0000-4000-8000-00000000000b" },
};
const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const tokens = new Map();
const tables = {
  projects: JSON.parse(
    readFileSync(new URL("projects.json", import.meta.url), "utf8"),
  ),
  certificates: [],
  drafts: [],
  revisions: [],
  settings: [],
  messages: [],
  events: [],
  activity: [],
};

const files = new Map();

const matches = (row, query) =>
  [...query].every(([name, rule]) => {
    if (
      ["select", "order", "limit", "offset", "on_conflict", "columns"].includes(
        name,
      )
    )
      return true;
    if (rule.startsWith("gte.")) return row[name] >= rule.slice(4);
    if (rule.startsWith("lt.")) return row[name] < rule.slice(3);
    if (rule === "is.null") return row[name] == null;
    if (rule === "not.is.null") return row[name] != null;
    return String(row[name]) === rule.slice(3);
  });

// What the database triggers record, roughly.
function log(area, what, title = "", row_id = null) {
  tables.activity.push({
    id: tables.activity.length + 1,
    at: new Date().toISOString(),
    area,
    what,
    title,
    row_id,
  });
}
function record(name, row, method, changes) {
  if (name === "drafts") {
    const of = tables[row.table_name]?.find((r) => r.id === row.row_id);
    if (row.table_name === "settings")
      of && log(of.key, "Saved changes to", "", row.row_id);
    else log(row.table_name, "Saved changes to", of?.title, row.row_id);
  } else if (name === "settings") {
    if (method === "PATCH" && row.key !== "styles")
      log(row.key, "Published", "", row.id);
  } else if (name === "projects" || name === "certificates") {
    if (method === "POST") log(name, "Added", row.title, row.id);
    else if (method === "DELETE")
      log(name, "Deleted for good", row.title, row.id);
    else if (changes.deleted_at) log(name, "Deleted", row.title, row.id);
    else if (changes.title) log(name, "Updated", row.title, row.id);
  }
}

// Just enough of the database API: filters, ordering, and who may write.
function table(req, res, url, body, admin, send) {
  const name = url.pathname.split("/").pop();
  const rows = tables[name];
  const single = (req.headers.accept ?? "").includes("pgrst.object");
  const aliases = (url.searchParams.get("select") ?? "")
    .split(",")
    .map((c) => c.split(":"))
    .filter((c) => c.length === 2);
  const reply = (list) => {
    const out = list.map((r) => ({
      ...r,
      ...Object.fromEntries(aliases.map(([as, from]) => [as, r[from]])),
    }));
    send(200, single ? (out[0] ?? null) : out);
  };
  const found = rows.filter(
    (r) =>
      matches(r, url.searchParams) &&
      (admin || name === "settings" || (r.published && !r.deleted_at)),
  );
  if (req.method === "GET") {
    const order = url.searchParams.get("order")?.split(",") ?? [];
    found.sort((a, b) => {
      for (const rule of order) {
        const [key, way] = rule.split(".");
        const diff = (a[key] > b[key]) - (a[key] < b[key]);
        if (diff) return way === "desc" ? -diff : diff;
      }
      return 0;
    });
    return reply(found);
  }
  if (!admin) return send(401, { code: "42501", message: "denied" });
  if (req.method === "DELETE") {
    tables[name] = rows.filter((r) => !found.includes(r));
    if (name !== "drafts") found.forEach((r) => record(name, r, "DELETE", {}));
    return send(204);
  }
  if (req.method === "PATCH") {
    for (const row of found) {
      if ((body.title || body.value) && name !== "drafts")
        tables.revisions.push({
          id: tables.revisions.length + 1,
          table_name: name,
          row_id: row.id,
          snapshot: { ...row },
          created_at: new Date().toISOString(),
        });
      Object.assign(row, body);
      record(name, row, "PATCH", body);
    }
    return reply(found);
  }
  const row = {
    id: name === "activity" ? rows.length + 1 : crypto.randomUUID(),
    created_at: new Date().toISOString(),
    at: new Date().toISOString(),
    deleted_at: null,
    ...body,
  };
  const old =
    name === "drafts" &&
    rows.find(
      (r) => r.table_name === row.table_name && r.row_id === row.row_id,
    );
  if (old) Object.assign(old, body);
  else rows.push(row);
  record(name, old || row, "POST", body);
  return reply([row]);
}

createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    });
    res.end(body === undefined ? "" : JSON.stringify(body));
  };
  // the browser asks first before a request to another address
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE",
    });
    return res.end();
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  const text = bytes.toString();
  const url = new URL(req.url, "http://localhost");
  const token = (req.headers.authorization ?? "").replace("Bearer ", "");
  const email = tokens.get(token);
  const user = email && { ...users[email], email, aud: "authenticated" };

  if (url.pathname === "/") return send(200, {});
  if (url.pathname === "/auth/v1/token") {
    const { email, password } = JSON.parse(text);
    if (!users[email] || password !== "correct-password")
      return send(400, {
        code: 400,
        error_code: "invalid_credentials",
        msg: "Invalid login",
      });
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const body = part({ sub: users[email].id, exp, n: tokens.size });
    const access_token = `${part({ alg: "HS256", typ: "JWT" })}.${body}.${part("signature")}`;
    tokens.set(access_token, email);
    return send(200, {
      access_token,
      refresh_token: "refresh",
      token_type: "bearer",
      expires_in: 3600,
      expires_at: exp,
      user: { ...users[email], email, aud: "authenticated" },
    });
  }
  if (url.pathname === "/auth/v1/user")
    return user
      ? send(200, user)
      : send(403, { code: 403, error_code: "bad_jwt", msg: "Invalid token" });
  if (url.pathname === "/auth/v1/logout") {
    tokens.delete(token);
    return send(204);
  }
  if (url.pathname === "/rest/v1/admins")
    return send(
      200,
      email === "admin@example.com" ? [{ user_id: user.id }] : [],
    );
  const admin = email === "admin@example.com";
  if (url.pathname === "/rest/v1/rpc/send_message") {
    const m = JSON.parse(text);
    tables.messages.push({
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      name: m.p_name,
      email: m.p_email,
      topic: m.p_topic,
      body: m.p_body,
      read: false,
    });
    return send(200, "ok");
  }
  if (url.pathname === "/rest/v1/rpc/record_event") {
    const e = JSON.parse(text);
    tables.events.push({
      kind: e.p_kind,
      path: e.p_path,
      label: e.p_label,
      device: e.p_device,
      visitor: e.p_visitor,
    });
    return send(200, true);
  }
  // a rough copy of the SQL, enough to show the page
  if (url.pathname === "/rest/v1/rpc/view_total")
    return send(200, tables.events.filter((e) => e.kind === "view").length);
  if (url.pathname === "/rest/v1/rpc/visit_total")
    return send(
      200,
      new Set(
        tables.events.filter((e) => e.kind === "view").map((e) => e.visitor),
      ).size,
    );
  if (url.pathname === "/rest/v1/rpc/analytics") {
    if (!admin) return send(401, { code: "42501", message: "denied" });
    const e = tables.events;
    const of = (kind) => e.filter((x) => x.kind === kind);
    const tops = (what, list, key) =>
      [...new Set(list.map((x) => x[key]))].map((name) => ({
        what,
        name,
        n: list.filter((x) => x[key] === name).length,
      }));
    return send(200, {
      visitors: new Set(e.map((x) => x.visitor)).size,
      views: of("view").length,
      projects: of("project").length,
      certificates: of("certificate").length,
      cv: of("cv").length,
      series: [
        { at: "2026-12-25T00:00", views: of("view").length, visitors: 1 },
      ],
      top: [
        ...tops("pages", of("view"), "path"),
        ...tops("projects", of("project"), "label"),
        ...tops("devices", of("view"), "device"),
        ...tops("scroll", of("scroll"), "label"),
        ...tops("clicks", of("click"), "label"),
      ],
    });
  }
  if (url.pathname.startsWith("/storage/v1/object/public/media/")) {
    const file = files.get(url.pathname.replace("/public", ""));
    if (!file) return send(404, {});
    res.writeHead(200, { "Access-Control-Allow-Origin": "*" });
    return res.end(file);
  }
  if (url.pathname.startsWith("/storage/v1/object/media/")) {
    if (!admin) return send(400, {});
    files.set(url.pathname, bytes);
    return send(200, { Key: url.pathname });
  }
  if (url.pathname.split("/").pop() in tables)
    return table(req, res, url, text ? JSON.parse(text) : {}, admin, send);
  send(404, { message: "Not found" });
}).listen(54329);
