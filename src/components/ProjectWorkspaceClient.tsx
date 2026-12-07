"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  HardHat,
  Layers,
  MessageSquarePlus,
  Plus,
} from "lucide-react";
import { PROJECT_PHASES_ORDER, getAllowedNextPhases } from "@/lib/lifecycle";
import type { ProjectPhase } from "@prisma/client";

interface ProjectWorkspaceProps {
  userRole: string;
  initialIsSaved: boolean;
  project: {
    id: string;
    code: string;
    title: string;
    description: string;
    sector: string;
    phase: ProjectPhase;
    address: string;
    contractValue: number;
    budgetSpent: number;
    retentionRate: number;
    progressPct: number;
    zone: { code: string; name: string };
    clientOrg: { name: string };
    engineer: { name: string; email: string };
    manager: { name: string; email: string };
    phaseEvents: Array<{
      id: string;
      fromPhase: string | null;
      toPhase: string;
      notes: string;
      createdAt: string;
      actor: { name: string; role: string };
    }>;
    rfis: Array<{
      id: string;
      code: string;
      subject: string;
      question: string;
      response: string | null;
      priority: string;
      status: string;
      author: { name: string; role: string };
    }>;
    fieldLogs: Array<{
      id: string;
      logDate: string;
      weather: string;
      crewCount: number;
      safetyScore: number;
      incidentsCount: number;
      summary: string;
      hazardsNoted: string | null;
      author: { name: string };
    }>;
    quotes: Array<{
      id: string;
      code: string;
      title: string;
      type: string;
      status: string;
      promoCode: string | null;
      subtotal: number;
      discountAmount: number;
      taxRate: number;
      taxAmount: number;
      retentionAmount: number;
      commissionAmount: number;
      totalAmount: number;
      sandboxState: string;
      notes: string | null;
      lineItems: Array<{
        id: string;
        category: string;
        description: string;
        unit: string;
        quantity: number;
        unitPrice: number;
        lineTotal: number;
      }>;
    }>;
    punchTasks: Array<{
      id: string;
      title: string;
      location: string;
      trade: string;
      priority: string;
      status: string;
    }>;
    milestones: Array<{
      id: string;
      title: string;
      category: string;
      status: string;
      signOffBy: string | null;
      dueDate: string;
    }>;
  };
}

export function ProjectWorkspaceClient({
  userRole,
  initialIsSaved,
  project: initialProject,
}: ProjectWorkspaceProps) {
  const [project, setProject] = useState(initialProject);
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [activeTab, setActiveTab] = useState<"boq" | "logs" | "rfis" | "punch" | "milestones">(
    "boq"
  );
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  // Phase Advance Form
  const allowedNext = getAllowedNextPhases(project.phase);
  const [nextPhase, setNextPhase] = useState<string>(allowedNext[0] ?? "");
  const [phaseNotes, setPhaseNotes] = useState("");

  // Promo input per quote
  const [promoInputs, setPromoInputs] = useState<Record<string, string>>({});

  // Field Log Form
  const [weather, setWeather] = useState("Clear, 62°F");
  const [crewCount, setCrewCount] = useState(42);
  const [safetyScore, setSafetyScore] = useState(98);
  const [logSummary, setLogSummary] = useState("");

  // RFI Form
  const [rfiSubject, setRfiSubject] = useState("");
  const [rfiQuestion, setRfiQuestion] = useState("");

  // Punch Form
  const [punchTitle, setPunchTitle] = useState("");
  const [punchLocation, setPunchLocation] = useState("");
  const [punchTrade, setPunchTrade] = useState("Structural Steel");

  // New BOQ Quote Form
  const [quoteTitle, setQuoteTitle] = useState("");
  const [quoteDesc, setQuoteDesc] = useState("");
  const [quoteQty, setQuoteQty] = useState(10);
  const [quotePrice, setQuotePrice] = useState(2500);
  const [quotePromo, setQuotePromo] = useState("");

  const canEditSite = ["OWNER", "ADMIN", "MANAGER", "ENGINEER"].includes(userRole);
  const canSandboxAccept = ["CLIENT", "OWNER", "ADMIN"].includes(userRole);

  async function toggleSaveSite() {
    const res = await fetch("/api/saved-sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: project.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setIsSaved(data.saved);
    }
  }

  async function handlePhaseAdvance(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFeedback("");
    const res = await fetch(`/api/projects/${project.id}/phase`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toPhase: nextPhase, notes: phaseNotes }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Phase transition failed");
      return;
    }
    setProject((prev) => ({
      ...prev,
      phase: data.project.phase,
      progressPct: data.project.progressPct,
      phaseEvents: [data.event, ...prev.phaseEvents],
    }));
    const updatedNext = getAllowedNextPhases(data.project.phase);
    setNextPhase(updatedNext[0] ?? "");
    setPhaseNotes("");
    setFeedback(`Phase advanced to ${data.project.phase}`);
  }

  async function handleSandboxAction(
    quoteId: string,
    action: "succeeded" | "failed" | "cancelled"
  ) {
    setError("");
    setFeedback("");
    const promoCode = promoInputs[quoteId];
    const res = await fetch(`/api/quotes/${quoteId}/sandbox`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, promoCode: promoCode || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Sandbox action failed");
      return;
    }
    setProject((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => (q.id === quoteId ? data.quote : q)),
    }));
    setFeedback(`Quote ${data.quote.code} marked ${data.quote.status} (${data.quote.sandboxState})`);
  }

  async function handleCreateQuote(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/projects/${project.id}/quotes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: quoteTitle,
        type: "CHANGE_ORDER",
        promoCode: quotePromo || undefined,
        lineItems: [
          {
            category: "General Construction",
            description: quoteDesc,
            unit: "UNIT",
            quantity: Number(quoteQty),
            unitPrice: Number(quotePrice),
          },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to issue BOQ quote");
      return;
    }
    setProject((prev) => ({ ...prev, quotes: [data.quote, ...prev.quotes] }));
    setQuoteTitle("");
    setQuoteDesc("");
    setQuotePromo("");
    setFeedback(`Issued ${data.quote.code} ($${data.quote.totalAmount.toLocaleString()})`);
  }

  async function handleCreateFieldLog(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/projects/${project.id}/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weather,
        crewCount: Number(crewCount),
        safetyScore: Number(safetyScore),
        incidentsCount: 0,
        summary: logSummary,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to create field log");
      return;
    }
    setProject((prev) => ({ ...prev, fieldLogs: [data.log, ...prev.fieldLogs] }));
    setLogSummary("");
    setFeedback("Daily field inspection log recorded.");
  }

  async function handleCreateRfi(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/projects/${project.id}/rfis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: rfiSubject,
        question: rfiQuestion,
        priority: "HIGH",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to submit RFI");
      return;
    }
    setProject((prev) => ({ ...prev, rfis: [data.rfi, ...prev.rfis] }));
    setRfiSubject("");
    setRfiQuestion("");
    setFeedback(`Submitted ${data.rfi.code}`);
  }

  async function handleCreatePunch(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/projects/${project.id}/punch-list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: punchTitle,
        location: punchLocation,
        trade: punchTrade,
        priority: "MEDIUM",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to add punch-list item");
      return;
    }
    setProject((prev) => ({ ...prev, punchTasks: [data.task, ...prev.punchTasks] }));
    setPunchTitle("");
    setPunchLocation("");
  }

  async function togglePunchStatus(taskId: string, nextStatus: string) {
    const res = await fetch(`/api/projects/${project.id}/punch-list`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, status: nextStatus }),
    });
    if (res.ok) {
      setProject((prev) => ({
        ...prev,
        punchTasks: prev.punchTasks.map((t) =>
          t.id === taskId ? { ...t, status: nextStatus } : t
        ),
      }));
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-500">{project.code}</span>
            <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold text-amber-800">
              {project.phase}
            </span>
            <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-xs text-slate-700">
              {project.zone.code}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">{project.title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">{project.description}</p>
        </div>

        <button
          type="button"
          onClick={toggleSaveSite}
          className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition ${
            isSaved
              ? "border-amber-400 bg-amber-50 text-amber-800"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          {isSaved ? "Saved Site" : "Save Site"}
        </button>
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Phase Progression Timeline */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Construction Phase Lifecycle ({project.progressPct}%)
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">
            Contract: ${project.contractValue.toLocaleString()} &middot; Spent: $
            {project.budgetSpent.toLocaleString()}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {PROJECT_PHASES_ORDER.map((ph) => {
            const isCurrent = project.phase === ph;
            const currentIdx = PROJECT_PHASES_ORDER.indexOf(project.phase);
            const idx = PROJECT_PHASES_ORDER.indexOf(ph);
            const completed = currentIdx > idx;
            return (
              <div
                key={ph}
                className={`rounded border p-2.5 font-mono text-xs ${
                  isCurrent
                    ? "border-amber-500 bg-amber-50 font-bold text-amber-900"
                    : completed
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
              >
                {ph}
              </div>
            );
          })}
        </div>

        {canEditSite && allowedNext.length > 0 && (
          <form
            onSubmit={handlePhaseAdvance}
            className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center"
          >
            <select
              value={nextPhase}
              onChange={(e) => setNextPhase(e.target.value)}
              className="rounded border border-slate-300 px-3 py-1.5 font-mono text-xs"
            >
              {allowedNext.map((ph) => (
                <option key={ph} value={ph}>
                  Advance to {ph}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={phaseNotes}
              onChange={(e) => setPhaseNotes(e.target.value)}
              placeholder="Inspection / gate sign-off notes..."
              className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="rounded bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Commit Phase Transition
            </button>
          </form>
        )}
      </section>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "boq", label: `BOQ & Quotes (${project.quotes.length})`, icon: FileSpreadsheet },
          { id: "logs", label: `Field Safety Logs (${project.fieldLogs.length})`, icon: HardHat },
          { id: "rfis", label: `RFIs (${project.rfis.length})`, icon: MessageSquarePlus },
          { id: "punch", label: `Punch List (${project.punchTasks.length})`, icon: ClipboardCheck },
          { id: "milestones", label: `Handover (${project.milestones.length})`, icon: CheckCircle2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: BOQ & Quotes */}
      {activeTab === "boq" && (
        <div className="space-y-6">
          {canEditSite && (
            <form
              onSubmit={handleCreateQuote}
              className="rounded-lg border border-slate-200 bg-white p-5"
            >
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Plus className="h-4 w-4 text-amber-600" />
                Issue New BOQ / Change Order Quote
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <input
                  type="text"
                  required
                  value={quoteTitle}
                  onChange={(e) => setQuoteTitle(e.target.value)}
                  placeholder="Quote title"
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={quoteDesc}
                  onChange={(e) => setQuoteDesc(e.target.value)}
                  placeholder="Line item description"
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  required
                  value={quoteQty}
                  onChange={(e) => setQuoteQty(Number(e.target.value))}
                  placeholder="Qty"
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  required
                  value={quotePrice}
                  onChange={(e) => setQuotePrice(Number(e.target.value))}
                  placeholder="Unit price ($)"
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={quotePromo}
                    onChange={(e) => setQuotePromo(e.target.value)}
                    placeholder="Promo (CIVIL10)"
                    className="w-full rounded border border-slate-300 px-3 py-1.5 font-mono text-xs"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Issue
                  </button>
                </div>
              </div>
            </form>
          )}

          {project.quotes.map((q) => (
            <div key={q.id} className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {q.code} &middot; {q.type}
                  </span>
                  <h3 className="text-base font-bold text-slate-950">{q.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  {q.promoCode && (
                    <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700">
                      PROMO: {q.promoCode}
                    </span>
                  )}
                  <span
                    className={`rounded px-2.5 py-0.5 font-mono text-xs font-bold ${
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
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 font-mono uppercase text-slate-500">
                      <th className="py-2">Category</th>
                      <th className="py-2">Description</th>
                      <th className="py-2">Qty / Unit</th>
                      <th className="py-2">Unit Price</th>
                      <th className="py-2 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {q.lineItems.map((li) => (
                      <tr key={li.id}>
                        <td className="py-2 font-medium text-slate-700">{li.category}</td>
                        <td className="py-2 text-slate-600">{li.description}</td>
                        <td className="py-2 font-mono">
                          {li.quantity} {li.unit}
                        </td>
                        <td className="py-2 font-mono">${li.unitPrice.toLocaleString()}</td>
                        <td className="py-2 text-right font-mono font-semibold">
                          ${li.lineTotal.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded bg-slate-50 p-3 font-mono text-xs sm:grid-cols-6">
                <div>
                  <span className="block text-slate-500">Subtotal</span>
                  <span className="font-bold">${q.subtotal.toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Discount</span>
                  <span className="font-bold text-emerald-700">
                    -${q.discountAmount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">Tax ({q.taxRate}%)</span>
                  <span className="font-bold">${q.taxAmount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Retention</span>
                  <span className="font-bold text-amber-700">
                    -${q.retentionAmount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">Commission</span>
                  <span className="font-bold">${q.commissionAmount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Net Draw Total</span>
                  <span className="text-sm font-bold text-slate-950">
                    ${q.totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {canSandboxAccept && q.status !== "ACCEPTED" && q.status !== "CANCELLED" && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={promoInputs[q.id] ?? ""}
                      onChange={(e) =>
                        setPromoInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Contract code (CIVIL10 / STEEL15)"
                      className="rounded border border-slate-300 px-3 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSandboxAction(q.id, "succeeded")}
                      className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Sandbox: Accept Draw (Succeeded)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSandboxAction(q.id, "failed")}
                      className="rounded border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      Simulate Failed
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSandboxAction(q.id, "cancelled")}
                      className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Field Safety Logs */}
      {activeTab === "logs" && (
        <div className="space-y-4">
          {canEditSite && (
            <form
              onSubmit={handleCreateFieldLog}
              className="rounded-lg border border-slate-200 bg-white p-5"
            >
              <h3 className="text-sm font-bold text-slate-900">Record Daily Field &amp; Safety Log</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  placeholder="Weather"
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="number"
                  required
                  value={crewCount}
                  onChange={(e) => setCrewCount(Number(e.target.value))}
                  placeholder="Crew Count"
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={safetyScore}
                  onChange={(e) => setSafetyScore(Number(e.target.value))}
                  placeholder="Safety Score (0-100)"
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                value={logSummary}
                onChange={(e) => setLogSummary(e.target.value)}
                placeholder="Daily work completed, crane picks, toolbox talk..."
                className="mt-3 w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="mt-3 rounded bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Submit Field Log
              </button>
            </form>
          )}

          {project.fieldLogs.map((log) => (
            <div key={log.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="font-bold text-slate-900">
                  Crew: {log.crewCount} &middot; {log.weather}
                </span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                  Safety Score: {log.safetyScore}/100
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{log.summary}</p>
              {log.hazardsNoted && (
                <p className="mt-1 text-xs text-amber-700">Hazard Note: {log.hazardsNoted}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: RFIs */}
      {activeTab === "rfis" && (
        <div className="space-y-4">
          <form onSubmit={handleCreateRfi} className="rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Submit Request for Information (RFI)</h3>
            <div className="mt-3 space-y-3">
              <input
                type="text"
                required
                value={rfiSubject}
                onChange={(e) => setRfiSubject(e.target.value)}
                placeholder="RFI Subject"
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
              />
              <textarea
                rows={2}
                required
                value={rfiQuestion}
                onChange={(e) => setRfiQuestion(e.target.value)}
                placeholder="Technical question or drawing reference..."
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="rounded bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Create RFI
              </button>
            </div>
          </form>

          {project.rfis.map((rfi) => (
            <div key={rfi.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-500">{rfi.code}</span>
                <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-800">
                  {rfi.status}
                </span>
              </div>
              <h4 className="mt-1 font-bold text-slate-900">{rfi.subject}</h4>
              <p className="mt-1 text-sm text-slate-600">{rfi.question}</p>
              {rfi.response && (
                <div className="mt-2 rounded bg-slate-50 p-2.5 text-xs text-slate-700">
                  <strong>Response:</strong> {rfi.response}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Punch List */}
      {activeTab === "punch" && (
        <div className="space-y-4">
          {canEditSite && (
            <form
              onSubmit={handleCreatePunch}
              className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-4"
            >
              <input
                type="text"
                required
                value={punchTitle}
                onChange={(e) => setPunchTitle(e.target.value)}
                placeholder="Punch-list item"
                className="rounded border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                value={punchLocation}
                onChange={(e) => setPunchLocation(e.target.value)}
                placeholder="Location (e.g. Level 8)"
                className="rounded border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                value={punchTrade}
                onChange={(e) => setPunchTrade(e.target.value)}
                placeholder="Trade"
                className="rounded border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="rounded bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Add Punch Task
              </button>
            </form>
          )}

          {project.punchTasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-4"
            >
              <div>
                <h4 className="font-semibold text-slate-900">{task.title}</h4>
                <p className="text-xs text-slate-500">
                  {task.location} &middot; {task.trade}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold">
                  {task.status}
                </span>
                {canEditSite && task.status !== "VERIFIED" && (
                  <button
                    type="button"
                    onClick={() =>
                      togglePunchStatus(
                        task.id,
                        task.status === "OPEN" ? "IN_PROGRESS" : "VERIFIED"
                      )
                    }
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100"
                  >
                    Advance
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 5: Handover Milestones */}
      {activeTab === "milestones" && (
        <div className="space-y-3">
          {project.milestones.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4"
            >
              <div>
                <span className="font-mono text-xs text-slate-500">{m.category}</span>
                <h4 className="font-bold text-slate-900">{m.title}</h4>
                {m.signOffBy && (
                  <p className="text-xs text-emerald-700">Signed off by {m.signOffBy}</p>
                )}
              </div>
              <span
                className={`rounded px-2.5 py-0.5 font-mono text-xs font-bold ${
                  m.status === "COMPLETED"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {m.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
