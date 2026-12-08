import { notFound, redirect } from "next/navigation";
import { serverGet } from "./server";

/**
 * Server Component data loader for the admin panel: redirects to the login page when the
 * session is missing or rejected, shows the 404 page for missing records, and throws
 * (rendering error.tsx) for anything else. No internals are passed to the browser.
 */
export async function loadAdmin<T>(path: string): Promise<{ data: T; meta?: unknown }> {
  const result = await serverGet<T>(path);
  if (result.ok) return { data: result.data, meta: result.meta };
  if (result.status === 401) redirect("/admin/login?expired=1");
  if (result.status === 404) notFound();
  throw new Error(result.status === 0 ? "The admin service is not reachable." : "The admin service returned an error.");
}
