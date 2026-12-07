"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { User } from "lucide-react";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [title, setTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setName(d.user.name ?? "");
          setEmail(d.user.email ?? "");
          setRole(d.user.role ?? "");
          setTitle(d.user.title ?? "");
          setPhone(d.user.phone ?? "");
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved("");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, title, phone }),
    });
    if (res.ok) setSaved("Profile updated.");
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-4">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-950">
          <User className="h-5 w-5 text-amber-600" />
          User Profile
        </h1>
        <Link
          href="/dashboard"
          className="rounded-md bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
        >
          Back to Dashboard
        </Link>
      </div>

      <form
        onSubmit={handleSave}
        className="max-w-xl space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      >
        {saved && (
          <div className="rounded border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800">
            {saved}
          </div>
        )}
        <div className="flex items-center justify-between rounded bg-slate-50 p-3 font-mono text-xs">
          <span>{email}</span>
          <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-amber-400">{role}</span>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Save Profile
        </button>
      </form>
    </div>
  );
}
