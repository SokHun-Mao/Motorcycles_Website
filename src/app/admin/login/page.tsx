"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Crown, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#fdfbf7] via-[#f6ebd5] to-[#e6cfa2] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e5d4b3] bg-white/95 p-8 shadow-2xl shadow-[#9b6f1c]/15 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#cfa246]/50 bg-gradient-to-br from-[#f7ecd2] to-[#e5c98b] text-[#8c6214] shadow-sm">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-wide text-[#9b6f1c]">
              Admin Console
            </h1>
            <p className="text-xs text-[#7a6855]">
              Sign in to manage motorcycles &amp; shop settings
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5c4a38]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@motoshop.kh"
              className="mt-1.5 w-full rounded-xl border border-[#dfcda9] bg-[#fdfbf7] px-4 py-2.5 text-sm text-[#2b2118] placeholder:text-[#a89885] focus:border-[#9b6f1c] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5c4a38]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-[#dfcda9] bg-[#fdfbf7] px-4 py-2.5 text-sm text-[#2b2118] placeholder:text-[#a89885] focus:border-[#9b6f1c] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-bold uppercase tracking-wider shadow-md disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#7a6855] hover:text-[#9b6f1c]"
          >
            &larr; Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
