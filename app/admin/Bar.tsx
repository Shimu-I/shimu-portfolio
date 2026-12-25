import Link from "next/link";
import { signOut } from "./actions";

export default function Bar() {
  return (
    <header className="cms-bar">
      <Link href="/admin">
        <b>
          JSS<span>.</span> Admin
        </b>
      </Link>
      <div>
        <Link href="/">View site</Link>
        <form action={signOut}>
          <button className="cms-button cms-quiet">Sign out</button>
        </form>
      </div>
    </header>
  );
}
