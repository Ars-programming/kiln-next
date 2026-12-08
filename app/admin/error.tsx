"use client";

import Container from "@/components/Container";
import PanelError from "./(panel)/error";

// Catches errors thrown by the admin panel layout itself (e.g. the session check).
export default function AdminError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="py-16">
      <PanelError {...props} />
    </Container>
  );
}
