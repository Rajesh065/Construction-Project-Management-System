# ApexBuild CPMS — Construction Project Management, BOQ & Field Operations Platform

ApexBuild CPMS is a full-stack Construction Project Management, Bill of Quantities (BOQ) Estimating, and Field Operations platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **SQLite**.

## Key Capabilities

- **5-Role RBAC & Regional Zone Scoping**:
  - `OWNER` (Principal Contractor): Portfolio contract value, margin & retention caps, tax/discount governance, security audit logs, and `DEV_OUTBOX`.
  - `ADMIN` (Project Controls): Regional zone & subcontractor compliance moderation, user visibility, and support ticket resolution.
  - `MANAGER` (Regional Project Manager): Zone-scoped budget vs. actuals, schedule velocity, and change-order oversight.
  - `ENGINEER` (Site Engineer / Superintendent): Assigned job sites, phase-gate progression, daily field & safety inspection logs, RFIs, BOQ quote builder, and punch-list tasks.
  - `CLIENT` (Property Owner): Scoped construction projects, itemized BOQ & change-order review, sandbox milestone draw acceptance (`succeeded`, `failed`, `cancelled`), and handover milestones.
- **Server-Verified Construction Workflows**:
  - Phase lifecycle state machine (`PLANNING -> PERMITTING -> FOUNDATION -> STRUCTURAL -> MEP_FINISHING -> HANDOVER` / `ON_HOLD`).
  - Authoritative server-side BOQ math with promo/contract code validation (`CIVIL10`, `STEEL15`, `EARLYDRAW5`), tax, retention holdback, and principal commission.
- **Security & Authentication**:
  - Salted `scrypt` password hashing, DB-backed HTTP-only HMAC-SHA256 JWT sessions with revocation, sliding-window rate limiting, Zod validation, and persistent `DEV_OUTBOX` when SMTP is unconfigured.

## Demo Accounts (Password: `Password123!`)

- Owner: `owner@apexbuild.io`
- Admin: `admin@apexbuild.io`
- Manager: `manager@apexbuild.io`
- Engineer: `engineer@apexbuild.io`
- Client: `client@apexbuild.io`

## Local Setup & Verification

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run typecheck
npm test
npm run build
npm run dev
```
