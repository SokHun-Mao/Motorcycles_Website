import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getShopSettings } from "@/lib/queries";
import { AdminNav } from "@/components/AdminNav";
import { AdminSettingsClient } from "@/components/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const settings = await getShopSettings();

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      <AdminNav userEmail={session.email} />
      <AdminSettingsClient initialSettings={settings} />
    </div>
  );
}
