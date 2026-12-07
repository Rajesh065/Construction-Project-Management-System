"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Bookmark,
  HardHat,
  History,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";

export interface WorkspaceUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

const SIDEBAR_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/saved-sites", label: "Saved Sites", icon: Bookmark },
  { href: "/history", label: "Project History", icon: History },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/support", label: "Support Center", icon: LifeBuoy },
  { href: "/profile", label: "User Profile", icon: User },
  { href: "/settings", label: "Account Settings", icon: Settings },
];

export function WorkspaceShell({
  user,
  children,
}: {
  user: WorkspaceUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-slate-950 text-slate-200 lg:flex">
        <div>
          <Link
            href="/"
            className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5 text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded bg-amber-500 text-slate-950">
              <HardHat className="h-4 w-4" />
            </span>
            <div>
              <span className="block text-sm font-bold tracking-tight">APEXBUILD</span>
              <span className="block font-mono text-[10px] text-slate-400">CPMS WORKSPACE</span>
            </div>
          </Link>

          <div className="border-b border-slate-800/80 px-5 py-4">
            <span className="inline-block rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400">
              {user.role}
            </span>
            <p className="mt-1.5 truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>

          <nav className="space-y-1 p-3">
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-slate-800 text-amber-400"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-800 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Mobile Header */}
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-slate-900">
            <HardHat className="h-5 w-5 text-amber-600" />
            <span>APEXBUILD</span>
            <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-amber-400">
              {user.role}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded border border-slate-200 p-1.5 text-slate-700"
            aria-label="Toggle workspace menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-slate-200 bg-slate-950 p-3 text-white lg:hidden">
            <nav className="space-y-1">
              {SIDEBAR_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-sm text-red-400 hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </nav>
          </div>
        )}

        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
