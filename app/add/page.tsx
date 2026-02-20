import { Suspense } from "react";
import { getContentIdentifiers } from "@/lib/actions";
import { AddForm } from "./add-form";
import { LoadingSpinner } from "@/components/loading";

export const dynamic = "force-dynamic";

export default function AddPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <AddLoader />
    </Suspense>
  );
}

async function AddLoader() {
  const identifiers = await getContentIdentifiers();
  return <AddForm existingIdentifiers={identifiers} />;
}
