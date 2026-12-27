import { requireAdmin } from "@/lib/auth";
import Shell from "../Shell";
import DesignView from "./DesignView";

export default async function DesignPage() {
  const { email } = await requireAdmin();
  return (
    <Shell email={email} here="/admin/design">
      <div className="cms-page">
        <h1>Design</h1>
        <DesignView />
      </div>
    </Shell>
  );
}
