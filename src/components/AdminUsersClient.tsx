"use client";

import { useState } from "react";
import { Check, KeyRound, Plus, UserCheck, UserX } from "lucide-react";
import type { AdminUserItem } from "@/lib/types";

export function AdminUsersClient({
  initialUsers,
  currentUserId,
}: {
  initialUsers: AdminUserItem[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);

  // Add staff form
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");
  const [userMsg, setUserMsg] = useState("");

  // Change own password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserMsg("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, full_name: fullName, password, role }),
    });
    if (res.ok) {
      const created = (await res.json()) as AdminUserItem;
      setUsers([...users, created]);
      setEmail("");
      setFullName("");
      setPassword("");
      setUserMsg("Staff account created!");
      setTimeout(() => setUserMsg(""), 3000);
    }
  };

  const toggleActive = async (u: AdminUserItem) => {
    if (u.id === currentUserId) return;
    const next = !u.is_active;
    setUsers(users.map((item) => (item.id === u.id ? { ...item, is_active: next } : item)));
    await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: next }),
    });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    const res = await fetch("/api/admin/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setPwErr(data.detail || "Failed to update password");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPwMsg("Password updated successfully!");
    setTimeout(() => setPwMsg(""), 3000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Staff Accounts */}
        <section className="glass-panel space-y-5 rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-black uppercase tracking-wide text-[#2b2118]">
              Staff Accounts
            </h1>
            {userMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <Check className="h-3.5 w-3.5" /> {userMsg}
              </span>
            )}
          </div>

          <form onSubmit={handleAddUser} className="grid gap-2.5 sm:grid-cols-2">
            <input
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
            />
            <input
              type="email"
              required
              placeholder="staff@motoshop.kh"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="flex-1 rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
              <button
                type="submit"
                className="btn-gold inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#efe6d5]">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-bold text-[#2b2118]">
                    {u.full_name}{" "}
                    <span className="ml-1 rounded-full bg-[#fdf6e4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#9b6f1c]">
                      {u.role}
                    </span>
                  </div>
                  <div className="text-xs text-[#7a6855]">{u.email}</div>
                </div>
                <button
                  type="button"
                  disabled={u.id === currentUserId}
                  onClick={() => toggleActive(u)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition disabled:opacity-50 ${
                    u.is_active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-[#f5efe2] text-[#7a6855]"
                  }`}
                >
                  {u.is_active ? (
                    <>
                      <UserCheck className="h-3.5 w-3.5" /> Active
                    </>
                  ) : (
                    <>
                      <UserX className="h-3.5 w-3.5" /> Disabled
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Change My Password */}
        <section className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-5 lg:self-start">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#9b6f1c]" />
            <h2 className="text-lg font-black uppercase tracking-wide text-[#2b2118]">
              Change My Password
            </h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            {pwErr && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {pwErr}
              </div>
            )}
            {pwMsg && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                {pwMsg}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfcda9] bg-white px-3.5 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfcda9] bg-white px-3.5 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="btn-gold w-full rounded-full py-2.5 text-xs font-bold uppercase tracking-wider shadow-sm"
            >
              Update Password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
