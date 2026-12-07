import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { Bell } from "lucide-react";

export default async function NotificationsPage() {
  const actor = await getSessionActor();
  if (!actor) redirect("/login");

  const notifications = await prisma.notification.findMany({
    where: { userId: actor.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <WorkspaceShell user={actor}>
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <Bell className="h-5 w-5 text-amber-600" />
            Notifications
          </h1>
        </div>
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-700">{n.type}</span>
                {n.link && (
                  <Link href={n.link} className="text-xs font-semibold text-slate-900 hover:underline">
                    View &rarr;
                  </Link>
                )}
              </div>
              <h2 className="mt-1 font-bold text-slate-900">{n.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{n.message}</p>
            </div>
          ))}
          {notifications.length === 0 && (
            <p className="text-sm text-slate-500">All caught up — no unread notifications.</p>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
