// A stand-in for Supabase with two accounts, so the login can be tested
// without the real project. Only the admin is in the admins table.
import { createServer } from "node:http";

const users = {
  "admin@example.com": { id: "00000000-0000-4000-8000-00000000000a" },
  "stranger@example.com": { id: "00000000-0000-4000-8000-00000000000b" },
};
const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const tokens = new Map();

createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(body === undefined ? "" : JSON.stringify(body));
  };
  let text = "";
  for await (const chunk of req) text += chunk;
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
  send(404, { message: "Not found" });
}).listen(54329);
