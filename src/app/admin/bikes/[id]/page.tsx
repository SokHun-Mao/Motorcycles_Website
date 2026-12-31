import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getActiveBrands, getActiveCategories } from "@/lib/queries";
import { AdminNav } from "@/components/AdminNav";
import { BikeFormClient } from "@/components/BikeFormClient";
import type { Motorcycle } from "@/lib/types";

export const dynamic = "force-dynamic";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

export default async function EditBikePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("moto_admin_session")?.value || "";

  const [bikeRes, brands, categories] = await Promise.all([
    fetch(`${BACKEND_URL}/api/admin/bikes/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }),
    getActiveBrands(),
    getActiveCategories(),
  ]);

  if (bikeRes.status === 404) notFound();
  if (bikeRes.status === 401) redirect("/admin/login");
  const bike = (await bikeRes.json()) as Motorcycle;

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      <AdminNav userEmail={session.email} />
      <BikeFormClient
        brands={brands}
        categories={categories}
        initialBike={bike}
      />
    </div>
  );
}
