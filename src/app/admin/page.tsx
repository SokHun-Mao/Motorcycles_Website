import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getBackendUrl } from "@/lib/queries";
import { AdminNav } from "@/components/AdminNav";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import type { Motorcycle } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("moto_admin_session")?.value || "";

  const res = await fetch(`${getBackendUrl()}/api/admin/bikes`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401) {
    redirect("/admin/login");
  }
  const data = (await res.json()) as { items: Motorcycle[] };

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      <AdminNav userEmail={session.email} />
      <AdminDashboardClient initialBikes={data.items || []} />
    </div>
  );
}
