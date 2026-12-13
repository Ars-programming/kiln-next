import type { Metadata } from "next";
import Link from "next/link";
import SearchBox from "@/components/admin/SearchBox";
import StatusActions from "@/components/admin/StatusActions";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatDateTime } from "@/lib/admin/format";
import { inquiriesHref, parseInquiryQuery, railsQueryString } from "@/lib/admin/query";
import { loadAdmin } from "@/lib/admin/session";
import type { Inquiry, PageMeta, StatusFilter } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Inquiries" };
export const dynamic = "force-dynamic";

const TABS: { status: StatusFilter | null; label: string }[] = [
  { status: null, label: "All active" },
  { status: "pending", label: "Unread" },
  { status: "read", label: "Read" },
  { status: "archived", label: "Archived" },
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function InquiriesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const get = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const parsed = parseInquiryQuery(get);
  const query = parsed.ok ? parsed.query : { q: "", status: null, page: 1, perPage: 20 };

  const { data: inquiries, meta } = await loadAdmin<Inquiry[]>(`/admin/inquiries?${railsQueryString(query)}`);
  const page = meta as PageMeta;
  const deleted = get("deleted") === "1";

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="eyebrow mb-3">Inquiries</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Inbox</h1>
      </div>

      {deleted && (
        <p role="status" className="w-fit rounded-full border border-fg/15 bg-fg/5 px-4 py-2 text-sm text-fg/90">
          Inquiry deleted.
        </p>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {TABS.map((t) => {
            const active = query.status === t.status;
            return (
              <Link
                key={t.label}
                href={inquiriesHref({ q: query.q, status: t.status })}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                  active ? "border-accent bg-accent text-bg" : "border-fg/15 text-muted hover:border-fg/30 hover:text-fg"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
        <SearchBox key={`${query.status}:${query.q}`} initial={query.q} status={query.status} />
      </div>

      {!parsed.ok && (
        <p role="alert" className="text-sm text-[#ff7a6b]">
          Unknown status filter; showing all active inquiries.
        </p>
      )}

      <p className="text-sm text-muted" aria-live="polite">
        {page.total_count === 0
          ? query.q
            ? `No inquiries match “${query.q}”.`
            : "No inquiries here yet."
          : `${page.total_count} ${page.total_count === 1 ? "inquiry" : "inquiries"}${query.q ? ` matching “${query.q}”` : ""}`}
      </p>

      {inquiries.length > 0 && (
        <>
          {/* Desktop: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">From</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Project</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Received</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-4 font-semibold"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {inquiries.map((i) => (
                  <tr key={i.id} className="align-middle transition-colors duration-200 hover:bg-fg/[0.03]">
                    <td className="max-w-[280px] px-5 py-4">
                      <Link href={`/admin/inquiries/${i.id}`} className="block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                        <span className={`block truncate ${i.status === "pending" ? "font-semibold text-fg" : "text-fg/90"} hover:text-accent`}>{i.name}</span>
                        <span className="block truncate text-muted">{i.company ? `${i.company} · ${i.email}` : i.email}</span>
                      </Link>
                    </td>
                    <td className="max-w-[320px] px-5 py-4">
                      <span className="block truncate text-fg/90">{i.service ?? "—"}</span>
                      <span className="block truncate text-muted">{i.message}</span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-muted">
                      <time dateTime={i.created_at}>{formatDateTime(i.created_at)}</time>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={i.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <StatusActions id={i.id} status={i.status} name={i.name} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: cards */}
          <ul className="flex flex-col gap-3 md:hidden">
            {inquiries.map((i) => (
              <li key={i.id} className="rounded-2xl border border-line bg-surface p-5">
                <Link href={`/admin/inquiries/${i.id}`} className="block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <span className={`min-w-0 truncate ${i.status === "pending" ? "font-semibold" : ""}`}>{i.name}</span>
                    <StatusBadge status={i.status} />
                  </div>
                  <p className="truncate text-sm text-muted">{i.email}</p>
                  <p className="mt-3 line-clamp-2 text-sm text-fg/85">{i.message}</p>
                  <p className="mt-3 text-xs text-muted">
                    {i.service ? `${i.service} · ` : ""}
                    <time dateTime={i.created_at}>{formatDateTime(i.created_at)}</time>
                  </p>
                </Link>
                <div className="mt-4 border-t border-line pt-4">
                  <StatusActions id={i.id} status={i.status} name={i.name} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {page.total_pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
          <PageLink disabled={page.page <= 1} href={inquiriesHref({ ...query, page: page.page - 1 })} label="← Previous" />
          <span className="text-sm text-muted">
            Page {page.page} of {page.total_pages}
          </span>
          <PageLink disabled={page.page >= page.total_pages} href={inquiriesHref({ ...query, page: page.page + 1 })} label="Next →" />
        </nav>
      )}
    </div>
  );
}

function PageLink({ href, label, disabled }: { href: string; label: string; disabled: boolean }) {
  const cls = "min-h-11 inline-flex items-center rounded-full border px-5 text-sm font-semibold";
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${cls} border-line text-muted/50`}>
        {label}
      </span>
    );
  }
  return (
    <Link href={href} className={`${cls} border-fg/20 text-fg transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent`}>
      {label}
    </Link>
  );
}
