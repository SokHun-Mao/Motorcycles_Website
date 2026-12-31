import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getActiveBrands, getActiveCategories } from "@/lib/queries";
import { AdminNav } from "@/components/AdminNav";
import { BikeFormClient } from "@/components/BikeFormClient";

export const dynamic = "force-dynamic";

export default async function NewBikePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [brands, categories] = await Promise.all([
    getActiveBrands(),
    getActiveCategories(),
  ]);

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      <AdminNav userEmail={session.email} />
      <BikeFormClient brands={brands} categories={categories} />
    </div>
  );
}
