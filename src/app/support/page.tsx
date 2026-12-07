"use client";

import { useEffect, useState } from "react";
import { LifeBuoy } from "lucide-react";
import Link from "next/link";

interface TicketItem {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  resolutionNotes: string | null;
}

export default function SupportPage() {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("GENERAL");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/tickets")
      .then((r) => r.json())
      .then((d) => {
        if (d.tickets) setTickets(d.tickets);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, description, category, priority: "MEDIUM" }),
    });
    const data = await res.json();
    if (res.ok && data.ticket) {
      setTickets((prev) => [data.ticket, ...prev]);
      setSubject("");
      setDescription("");
      setMsg(`Created ${data.ticket.ticketNumber}`);
    }
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <LifeBuoy className="h-5 w-5 text-amber-600" />
            Support Center
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Submit billing, change-order, safety, or access tickets to Project Controls.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-md bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
        >
          Back to Dashboard
        </Link>
      </div>

      {msg && (
        <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5"
        >
          <h2 className="text-base font-bold text-slate-900">Open New Ticket</h2>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="GENERAL">GENERAL</option>
            <option value="BILLING">BILLING</option>
            <option value="CHANGE_ORDER">CHANGE_ORDER</option>
            <option value="SAFETY">SAFETY</option>
            <option value="ACCESS">ACCESS</option>
          </select>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ticket subject"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your request..."
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Submit Support Ticket
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-slate-600">
                  {t.ticketNumber} &middot; {t.category}
                </span>
                <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                  {t.status}
                </span>
              </div>
              <h3 className="mt-1 font-bold text-slate-900">{t.subject}</h3>
              <p className="mt-1 text-sm text-slate-600">{t.description}</p>
              {t.resolutionNotes && (
                <p className="mt-2 rounded bg-emerald-50 p-2 text-xs text-emerald-800">
                  Resolution: {t.resolutionNotes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
