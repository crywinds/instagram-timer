import { Suspense } from "react";
import { HistoryContent } from "./history-content";
import { LoadingSpinner } from "@/components/loading";

export const dynamic = "force-dynamic";

export default function HistoryPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <HistoryContent />
    </Suspense>
  );
}
