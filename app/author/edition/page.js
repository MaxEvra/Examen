import { Suspense } from "react";
import EditionPageClient from "./components/EditionPageClient";

export default function Page() {
  return (
    <Suspense fallback={<div style={{ padding: 24 }}>Chargement…</div>}>
      <EditionPageClient />
    </Suspense>
  );
}
