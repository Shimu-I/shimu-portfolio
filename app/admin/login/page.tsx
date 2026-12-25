import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function Login() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="cms cms-login">
      <div className="cms-panel">
        <h1>
          Site <em>Admin</em>
        </h1>
        <p>Sign in to edit your portfolio.</p>
        <LoginForm />
        <Link href="/" className="cms-back">
          ← Back to the site
        </Link>
      </div>
    </div>
  );
}
