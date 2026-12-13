import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteInquiry from "@/components/admin/DeleteInquiry";
import MarkReadOnOpen from "@/components/admin/MarkReadOnOpen";
import StatusActions from "@/components/admin/StatusActions";
import { formatDateTime } from "@/lib/admin/format";
import { loadAdmin } from "@/lib/admin/session";
import type { Inquiry } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Inquiry" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function InquiryPage({ params }: Props) {
  const { id } = await params;
  if (!/^[1-9][0-9]{0,17}$/.test(id)) notFound();

  const { data: inquiry } = await loadAdmin<Inquiry>(`/admin/inquiries/${id}`);
  const subject = `Re: your inquiry to KILN${inquiry.service ? ` (${inquiry.service})` : ""}`;
  const mailto = `mailto:${encodeURIComponent(inquiry.email)}?subject=${encodeURIComponent(subject)}`;

  const details: [string, React.ReactNode][] = [
    ["Email", <a key="e" href={mailto} className="break-all text-accent hover:underline">{inquiry.email}</a>],
    ["Company", inquiry.company],
    ["Phone", inquiry.phone],
    ["Project type", inquiry.service],
    ["Budget", inquiry.budget],
    ["Received", <time key="c" dateTime={inquiry.created_at}>{formatDateTime(inquiry.created_at)}</time>],
    ["Read", inquiry.read_at ? formatDateTime(inquiry.read_at) : null],
    ["Archived", inquiry.archived_at ? formatDateTime(inquiry.archived_at) : null],
  ];

  return (
    <div className="flex flex-col gap-8">
      <MarkReadOnOpen id={inquiry.id} status={inquiry.status} />
      <Link href="/admin/inquiries" className="w-fit text-sm font-semibold text-muted transition-colors hover:text-accent">
        ← All inquiries
      </Link>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="eyebrow mb-3">Inquiry #{inquiry.id}</p>
          <h1 className="break-words font-display text-4xl font-semibold tracking-tight sm:text-5xl">{inquiry.name}</h1>
        </div>
        <StatusActions id={inquiry.id} status={inquiry.status} name={inquiry.name} showBadge size="md" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="message-heading" className="rounded-[28px] border border-line bg-surface p-6 sm:p-8">
          <h2 id="message-heading" className="eyebrow mb-5 !text-muted">Message</h2>
          {/* Rendered as text by React (escaped); line breaks kept. */}
          <p className="whitespace-pre-wrap break-words text-base leading-relaxed text-fg/90">{inquiry.message}</p>
        </section>

        <aside aria-labelledby="details-heading" className="flex flex-col gap-6 rounded-[28px] border border-line bg-surface p-6 sm:p-8">
          <h2 id="details-heading" className="eyebrow !text-muted">Contact details</h2>
          <dl className="flex flex-col gap-4 text-sm">
            {details
              .filter(([, v]) => v !== null && v !== undefined && v !== "")
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="mb-0.5 text-muted">{k}</dt>
                  <dd className="break-words text-fg/90">{v}</dd>
                </div>
              ))}
          </dl>
          <a
            href={mailto}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-accent bg-accent px-7 font-display text-[15px] font-semibold text-bg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(198,255,0,0.25)]"
          >
            Reply by email
          </a>
          <div className="border-t border-line pt-6">
            <DeleteInquiry id={inquiry.id} name={inquiry.name} />
          </div>
        </aside>
      </div>
    </div>
  );
}
