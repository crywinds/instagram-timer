import { Suspense } from "react";
import { getSettings, getDbStats } from "@/lib/actions";
import { SettingsContent } from "./settings-content";
import { LoadingSpinner } from "@/components/loading";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SettingsLoader />
    </Suspense>
  );
}

async function SettingsLoader() {
  const [settings, stats] = await Promise.all([getSettings(), getDbStats()]);
  return <SettingsContent settings={settings} stats={stats} />;
}
