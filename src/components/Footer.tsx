import Link from "next/link";
import { HardHat } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="grid w-full grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-10">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-amber-500 text-slate-950">
              <HardHat className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold tracking-tight text-white">
              APEXBUILD CPMS
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Unified construction project controls, server-verified BOQ estimating, daily field
            safety logs, and milestone draw governance for heavy-civil and commercial builders.
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            ISO 19650 ALIGNED &middot; SOC2-READY AUDIT TRAIL
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
            Platform
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/modules" className="hover:text-amber-400">Platform Modules</Link></li>
            <li><Link href="/zones" className="hover:text-amber-400">Regional Zones &amp; Sectors</Link></li>
            <li><Link href="/pricing" className="hover:text-amber-400">Pricing &amp; Sandbox Plans</Link></li>
            <li><Link href="/integrations" className="hover:text-amber-400">ERP &amp; BIM/CAD Integrations</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
            Company &amp; Support
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-amber-400">About ApexBuild</Link></li>
            <li><Link href="/contact" className="hover:text-amber-400">Contact Us</Link></li>
            <li><Link href="/faq" className="hover:text-amber-400">FAQ &amp; Field Guide</Link></li>
            <li><Link href="/login" className="hover:text-amber-400">5-Role Demo Login</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
            Governance &amp; Legal
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/privacy" className="hover:text-amber-400">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-amber-400">Terms &amp; Conditions</Link></li>
            <li><Link href="/verify-email" className="hover:text-amber-400">Email Verification</Link></li>
            <li><Link href="/forgot-password" className="hover:text-amber-400">Reset Credentials</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <span>&copy; 2026 ApexBuild Construction Systems Inc. All rights reserved.</span>
          <span className="font-mono">BUILD v2026.12 &middot; SANDBOX ENVIRONMENT</span>
        </div>
      </div>
    </footer>
  );
}
