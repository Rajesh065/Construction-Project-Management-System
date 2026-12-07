"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  HardHat,
  Lock,
  Mail,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";

interface DashboardProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    title: string | null;
  };
  projects: Array<{
    id: string;
    code: string;
    title: string;
    sector: string;
    phase: string;
    contractValue: number;
    budgetSpent: number;
    progressPct: number;
    zone: { code: string; name: string };
    clientOrg: { name: string };
    engineer: { name: string };
    manager: { name: string };
    _count: { rfis: number; quotes: number; fieldLogs: number; punchTasks: number };
  }>;
  quotes: Array<{
    id: string;
    code: string;
    title: string;
    type: string;
    status: string;
    totalAmount: number;
    sandboxState: string;
    projectId: string;
    project: { code: string; title: string };
  }>;
  configs: Array<{ id: string; key: string; value: string; description: string }>;
  subcontractors: Array<{
    id: string;
    name: string;
    trade: string;
    licenseNumber: string;
    complianceStatus: string;
    isApproved: boolean;
    zone: { code: string };
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail: string | null;
    actorRole: string | null;
    action: string;
    resource: string;
    details: string | null;
    createdAt: string;
  }>;
  devOutbox: Array<{
    id: string;
    toEmail: string;
    subject: string;
    body: string;
    type: string;
    createdAt: string;
  }>;
  tickets: Array<{
    id: string;
    ticketNumber: string;
    subject: string;
    status: string;
    priority: string;
    category: string;
  }>;
}

export function DashboardClient({
  user,
  projects,
  quotes,
  configs: initialConfigs,
  subcontractors: initialSubs,
  auditLogs,
  devOutbox,
  tickets,
}: DashboardProps) {
  const [search, setSearch] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("ALL");
  const [configs, setConfigs] = useState(initialConfigs);
  const [subs, setSubs] = useState(initialSubs);
  const [statusMsg, setStatusMsg] = useState("");

  const filteredProjects = projects.filter((p) => {
    const matchesPhase = phaseFilter === "ALL" || p.phase === phaseFilter;
    const q = search.toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.sector.toLowerCase().includes(q);
    return matchesPhase && matchesQuery;
  });

  const totalContractValue = projects.reduce((s, p) => s + p.contractValue, 0);
  const totalBudgetSpent = projects.reduce((s, p) => s + p.budgetSpent, 0);
  const avgProgress =
    projects.length > 0
      ? Math.round(projects.reduce((s, p) => s + p.progressPct, 0) / projects.length)
      : 0;

  async function updateConfig(key: string, value: string) {
    setStatusMsg("");
    const res = await fetch("/api/admin/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    if (res.ok) {
      setConfigs((prev) => prev.map((c) => (c.key === key ? { ...c, value } : c)));
      setStatusMsg(`Updated ${key} to ${value}`);
    }
  }

  async function toggleSubcontractor(id: string, isApproved: boolean) {
    const res = await fetch("/api/admin/subcontractors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isApproved }),
    });
    if (res.ok) {
      const data = await res.json();
      setSubs((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                isApproved: data.subcontractor.isApproved,
                complianceStatus: data.subcontractor.complianceStatus,
              }
            : s
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-amber-400">
              {user.role}
            </span>
            <span className="font-mono text-xs text-slate-500">{user.title ?? "Workspace"}</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            Welcome, {user.name}
          </h1>
        </div>
        {statusMsg && (
          <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
            {statusMsg}
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Scoped Portfolio Value</span>
            <DollarSign className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950">
            ${(totalContractValue / 1_000_000).toFixed(2)}M
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Spent: ${(totalBudgetSpent / 1_000_000).toFixed(2)}M
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Active Scoped Sites</span>
            <HardHat className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950">{projects.length}</p>
          <p className="mt-1 text-xs text-slate-500">Avg. Completion: {avgProgress}%</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>BOQ &amp; Change Orders</span>
            <ClipboardList className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950">{quotes.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            Pending Review: {quotes.filter((q) => q.status === "SENT").length}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Open Support Tickets</span>
            <Wrench className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-950">
            {tickets.filter((t) => t.status === "OPEN").length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Total Logged: {tickets.length}</p>
        </div>
      </div>

      {/* Scoped Projects Table + Filters */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              {user.role === "CLIENT"
                ? "My Construction Projects"
                : user.role === "ENGINEER"
                ? "Assigned Job Sites"
                : "Scoped Construction Sites"}
            </h2>
            <p className="text-xs text-slate-500">
              Click any site to open phase controls, BOQ quotes, safety logs, and RFIs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by code or title..."
                className="rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-sm"
              />
            </div>
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="ALL">All Phases</option>
              <option value="PLANNING">PLANNING</option>
              <option value="PERMITTING">PERMITTING</option>
              <option value="FOUNDATION">FOUNDATION</option>
              <option value="STRUCTURAL">STRUCTURAL</option>
              <option value="MEP_FINISHING">MEP_FINISHING</option>
              <option value="HANDOVER">HANDOVER</option>
              <option value="ON_HOLD">ON_HOLD</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 font-mono text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Code / Project</th>
                <th className="py-2.5 pr-4">Zone</th>
                <th className="py-2.5 pr-4">Phase</th>
                <th className="py-2.5 pr-4">Contract Value</th>
                <th className="py-2.5 pr-4">Progress</th>
                <th className="py-2.5 text-right">Workspace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProjects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4">
                    <span className="block font-mono text-xs text-slate-500">{p.code}</span>
                    <span className="font-semibold text-slate-900">{p.title}</span>
                    <span className="block text-xs text-slate-500">{p.clientOrg.name}</span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-700">{p.zone.code}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-800">
                      {p.phase}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-900">
                    ${p.contractValue.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-slate-900"
                          style={{ width: `${p.progressPct}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs">{p.progressPct}%</span>
                    </div>
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/projects/${p.id}`}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Open <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-slate-500">
                    No construction sites match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quotes & Milestone Draws */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold text-slate-950">
          BOQ Quotes, Change Orders &amp; Milestone Draws
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quotes.map((q) => (
            <div key={q.id} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-600">{q.code}</span>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                    q.status === "ACCEPTED"
                      ? "bg-emerald-100 text-emerald-800"
                      : q.status === "FAILED"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {q.status}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-slate-900">{q.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{q.project.title}</p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="font-mono text-sm font-bold text-slate-950">
                  ${q.totalAmount.toLocaleString()}
                </span>
                <Link
                  href={`/projects/${q.projectId}`}
                  className="text-xs font-semibold text-amber-700 hover:underline"
                >
                  Review / Sandbox &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* OWNER Governance Rules */}
      {user.role === "OWNER" && (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-950">
              Principal Governance: Margin, Retention &amp; Tax Rules
            </h2>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {configs.map((cfg) => (
              <div key={cfg.id} className="rounded border border-slate-200 p-4">
                <span className="font-mono text-xs font-bold text-slate-700">{cfg.key}</span>
                <p className="mt-1 text-xs text-slate-500">{cfg.description}</p>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    defaultValue={cfg.value}
                    onBlur={(e) => {
                      if (e.target.value !== cfg.value) {
                        updateConfig(cfg.key, e.target.value);
                      }
                    }}
                    className="w-28 rounded border border-slate-300 px-2.5 py-1 font-mono text-sm"
                  />
                  <span className="text-xs text-slate-400">% (blur to save)</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ADMIN / OWNER Subcontractor Moderation */}
      {(user.role === "ADMIN" || user.role === "OWNER") && (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-950">
              Subcontractor Compliance &amp; Zone Moderation
            </h2>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 font-mono text-xs uppercase text-slate-500">
                  <th className="py-2">Subcontractor</th>
                  <th className="py-2">Trade</th>
                  <th className="py-2">Zone</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subs.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 font-medium text-slate-900">
                      {s.name}
                      <span className="block font-mono text-xs text-slate-500">
                        {s.licenseNumber}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-600">{s.trade}</td>
                    <td className="py-2.5 font-mono text-xs">{s.zone.code}</td>
                    <td className="py-2.5">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                          s.isApproved
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {s.complianceStatus}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSubcontractor(s.id, !s.isApproved)}
                        className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-100"
                      >
                        {s.isApproved ? "Suspend" : "Approve"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* OWNER / ADMIN Audit Logs & DEV_OUTBOX */}
      {(user.role === "OWNER" || user.role === "ADMIN") && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-600" />
              <h2 className="text-base font-bold text-slate-950">Security Audit Logs</h2>
            </div>
            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="rounded border border-slate-100 bg-slate-50 p-2.5 text-xs">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-slate-900">{log.action}</span>
                    <span className="text-slate-500">{log.actorRole ?? "SYSTEM"}</span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{log.details ?? log.resource}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-amber-600" />
              <h2 className="text-base font-bold text-slate-950">DEV_OUTBOX (Persistent Queue)</h2>
            </div>
            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
              {devOutbox.map((msg) => (
                <div key={msg.id} className="rounded border border-slate-100 bg-slate-50 p-2.5 text-xs">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-semibold text-slate-900">{msg.toEmail}</span>
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px]">
                      {msg.type}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-slate-800">{msg.subject}</p>
                  <p className="mt-0.5 text-slate-600">{msg.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
