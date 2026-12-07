"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HardHat, Lock, Mail, ArrowRight } from "lucide-react";

const DEMO_ROLES = [
  {
    role: "OWNER",
    label: "Owner / Principal",
    email: "owner@apexbuild.io",
    desc: "Portfolio, Margin/Retention, Audit & Outbox",
  },
  {
    role: "ADMIN",
    label: "Admin Project Controls",
    email: "admin@apexbuild.io",
    desc: "Zones, Subcontractors, Users & Tickets",
  },
  {
    role: "MANAGER",
    label: "Project Manager (NE)",
    email: "manager@apexbuild.io",
    desc: "Zone Budget, Velocity & Change Orders",
  },
  {
    role: "ENGINEER",
    label: "Site Engineer / Supt",
    email: "engineer@apexbuild.io",
    desc: "Field Logs, RFIs, Phases & BOQ Builder",
  },
  {
    role: "CLIENT",
    label: "Client / Property Owner",
    email: "client@apexbuild.io",
    desc: "Assigned Sites, BOQ Quotes & Sandbox Draws",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  function quickFill(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("Password123!");
    setError("");
  }

  return (
    <div className="blueprint-grid flex min-h-screen w-full flex-col justify-center px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm lg:grid-cols-12">
        {/* Left: Login Form */}
        <div className="p-6 sm:p-10 lg:col-span-6">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-slate-900 text-amber-400">
              <HardHat className="h-4 w-4" />
            </span>
            <span className="font-mono text-xs font-bold uppercase tracking-wider">
              ApexBuild CPMS
            </span>
          </Link>

          <h1 className="mt-6 text-2xl font-bold text-slate-950">Sign in to Workspace</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your role-scoped construction project controls dashboard.
          </p>

          {error && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Work Email
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@apexbuild.io"
                  className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-amber-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Authenticating..." : "Sign In"}
              <ArrowRight className="h-4 w-4 text-amber-400" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New property owner or client?{" "}
            <Link href="/signup" className="font-semibold text-slate-900 hover:text-amber-600">
              Register Client Account
            </Link>
          </p>
        </div>

        {/* Right: 5-Role Demo Quick-Fill */}
        <div className="border-t border-slate-200 bg-slate-950 p-6 text-white sm:p-10 lg:col-span-6 lg:border-l lg:border-t-0">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-400">
            5-Role Demo Quick-Fill
          </span>
          <h2 className="mt-2 text-lg font-bold">Select a Persona to Populate Credentials</h2>
          <p className="mt-1 text-xs text-slate-400">
            All demo accounts use password <code className="text-amber-300">Password123!</code>
          </p>

          <div className="mt-5 space-y-2.5">
            {DEMO_ROLES.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => quickFill(item.email)}
                className="flex w-full items-center justify-between rounded-md border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-left transition hover:border-amber-500/70 hover:bg-slate-900"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-400">
                      {item.role}
                    </span>
                    <span className="text-sm font-semibold text-white">{item.label}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{item.desc}</p>
                </div>
                <span className="font-mono text-[11px] text-slate-400">Fill &rarr;</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
