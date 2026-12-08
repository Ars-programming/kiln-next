import Link from "next/link";

export default function InquiryNotFound() {
  return (
    <div className="rounded-[28px] border border-line bg-surface p-8 text-center sm:p-12">
      <p className="eyebrow mb-3">Not found</p>
      <h1 className="font-display text-3xl font-semibold tracking-tight">This inquiry doesn’t exist</h1>
      <p className="mx-auto mt-3 max-w-sm text-muted">It may have been deleted.</p>
      <Link href="/admin/inquiries" className="mt-8 inline-block text-sm font-semibold text-accent hover:underline">
        ← Back to inquiries
      </Link>
    </div>
  );
}
