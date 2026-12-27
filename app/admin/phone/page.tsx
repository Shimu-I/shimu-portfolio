import { requireAdmin } from "@/lib/auth";
import Shell from "../Shell";
import PhoneView from "./PhoneView";

export default async function PhonePage() {
  const { email } = await requireAdmin();
  return (
    <Shell email={email} here="/admin/phone">
      <div className="cms-page">
        <h1>Phone View</h1>
        <PhoneView />
      </div>
    </Shell>
  );
}
