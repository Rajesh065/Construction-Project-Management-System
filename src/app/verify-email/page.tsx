"use client";

import Link from "next/link";
import { useState } from "react";

export default function VerifyEmailPage() {
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error ?? "Verification failed");
    else setMessage(data.message);
  }

  return (
    <div className="blueprint-grid flex min-h-screen w-full items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-300 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Email Verification</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter the verification token from your email or DEV_OUTBOX.
        </p>
        {message && (
          <div className="mt-4 rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <form onSubmit={handleVerify} className="mt-5 space-y-4">
          <input
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Verification token"
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Verify Email
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-slate-600">
          <Link href="/dashboard" className="hover:underline">Go to Dashboard</Link>
        </p>
      </div>
    </div>
  );
}
