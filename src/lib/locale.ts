import { cookies } from "next/headers";
import type { Locale } from "./types";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const val = cookieStore.get("moto_locale")?.value;
  return val === "en" ? "en" : "km";
}
