"use client";
import { useActionState } from "react";
import { signIn } from "../actions";

export default function LoginForm() {
  const [state, action, busy] = useActionState(signIn, {
    error: "",
    email: "",
  });
  return (
    <form action={action} className="ad-form">
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email}
          required
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <p className="ad-error" role="alert">
        {state.error}
      </p>
      <button className="ad-button" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
