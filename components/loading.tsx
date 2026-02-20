import { Loader2 } from "lucide-react";

export function LoadingSpinner() {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export function LoadingCard() {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm animate-pulse">
      <div className="h-4 w-24 rounded bg-muted mb-3" />
      <div className="h-8 w-16 rounded bg-muted" />
    </div>
  );
}
