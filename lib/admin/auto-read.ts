// Opening an unread inquiry marks it as read. Pure function (no imports) so it can be
// unit-tested; the request itself is passed in by components/admin/MarkReadOnOpen.tsx.

/**
 * Sends `markRead` only for an unread ("pending") inquiry. Returns true when it was marked.
 * A failure is swallowed: the page stays usable and the "Mark read" button still works.
 */
export async function markReadIfUnread(status: string, markRead: () => Promise<boolean>): Promise<boolean> {
  if (status !== "pending") return false;
  try {
    return await markRead();
  } catch {
    return false;
  }
}
