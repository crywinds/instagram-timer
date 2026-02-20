import { Suspense } from "react";
import { getDashboardData } from "@/lib/actions";
import { DashboardContent } from "./dashboard-content";
import { LoadingSpinner } from "@/components/loading";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <DashboardLoader />
    </Suspense>
  );
}

async function DashboardLoader() {
  const data = await getDashboardData();
  return <DashboardContent data={data} />;
}
