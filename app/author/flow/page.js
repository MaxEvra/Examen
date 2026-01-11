// app/flow/page.js
import { Suspense } from "react";
import FlowPageClient from "./FlowPageClient";

export default function Page() {
  return (
    <Suspense fallback={<div style={{ padding: 24 }}>Chargement…</div>}>
      <FlowPageClient />
    </Suspense>
  );
}
