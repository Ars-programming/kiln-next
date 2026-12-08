import type { Metadata } from "next";
import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatDateTime } from "@/lib/admin/format";
import { loadAdmin } from "@/lib/admin/session";
import type { Stats } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const { data: stats } = await loadAdmin<Stats>("/admin/stats");

  const cards: { label: string; value: number; href?: string; highlight?: boolean }[] = [
    { label: "Unread", value: stats.pending, href: "/admin/inquiries?status=pending", highlight: stats.pending > 0 },
    { label: "Today", value: stats.today },
    { label: "Last 7 days", value: stats.last_7_days },
    { label: "Read", value: stats.read, href: "/admin/inquiries?status=read" },
    { label: "Archived", value: stats.archived, href: "/admin/inquiries?status=archived" },
    { label: "Total", value: stats.total },
  ];

  return (
    <div className="flex flex-col gap-12">
      <div>
        <p className="eyebrow mb-3">Overview</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Inquiries at a glance</h1>
      </div>

      <section aria-label="Statistics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => {
          const inner = (
            <>
              <span className="text-[13px] font-medium text-muted">{c.label}</span>
              <span className={`font-display text-4xl font-semibold tracking-tight ${c.highlight ? "text-accent" : "text-fg"}`}>{c.value}</span>
            </>
          );
          const cls = "flex min-h-28 flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5";
          return c.href ? (
            <Link key={c.label} href={c.href} className={`${cls} transition-colors duration-200 hover:border-fg/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent`}>
              {inner}
            </Link>
          ) : (
            <div key={c.label} className={cls}>
              {inner}
            </div>
          );
        })}
      </section>

      <section aria-labelledby="latest-heading" className="rounded-[28px] border border-line bg-surface p-5 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="latest-heading" className="font-display text-2xl font-semibold tracking-tight">Latest inquiries</h2>
          <Link href="/admin/inquiries" className="text-sm font-semibold text-accent hover:underline">
            View all →
          </Link>
        </div>
        {stats.latest.length === 0 ? (
          <p className="py-6 text-muted">No inquiries yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {stats.latest.map((i) => (
              <li key={i.id}>
                <Link
                  href={`/admin/inquiries/${i.id}`}
                  className="flex flex-col gap-2 py-4 transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                >
                  <span className="min-w-0">
                    <span className={`block truncate ${i.status === "pending" ? "font-semibold" : ""}`}>{i.name}</span>
                    <span className="block truncate text-sm text-muted">
                      {i.email}
                      {i.service ? ` · ${i.service}` : ""}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3 text-sm text-muted">
                    <StatusBadge status={i.status} />
                    <time dateTime={i.created_at}>{formatDateTime(i.created_at)}</time>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
