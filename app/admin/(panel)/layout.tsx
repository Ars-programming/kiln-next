import Container from "@/components/Container";
import AdminHeader from "@/components/admin/AdminHeader";
import { loadAdmin } from "@/lib/admin/session";
import type { AdminUser } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

// Every panel page is rendered on the server after Rails has confirmed the session.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { data } = await loadAdmin<{ admin: AdminUser; expires_at: string }>("/admin/session");
  return (
    <>
      <AdminHeader adminName={data.admin.name || data.admin.email} />
      <Container className="py-10 sm:py-14">{children}</Container>
    </>
  );
}
