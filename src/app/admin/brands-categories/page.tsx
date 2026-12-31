import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminNav } from "@/components/AdminNav";
import { BrandsCategoriesClient } from "@/components/BrandsCategoriesClient";
import type { Brand, Category } from "@/lib/types";

export const dynamic = "force-dynamic";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

export default async function AdminBrandsCategoriesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const cookieStore = await cookies();
  const token = cookieStore.get("moto_admin_session")?.value || "";

  const [brandsRes, catsRes] = await Promise.all([
    fetch(`${BACKEND_URL}/api/admin/brands`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }),
    fetch(`${BACKEND_URL}/api/admin/categories`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }),
  ]);

  const brands = (await brandsRes.json()) as Brand[];
  const categories = (await catsRes.json()) as Category[];

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      <AdminNav userEmail={session.email} />
      <BrandsCategoriesClient
        initialBrands={brands}
        initialCategories={categories}
      />
    </div>
  );
}
