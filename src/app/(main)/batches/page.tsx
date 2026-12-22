import { Suspense } from "react";
import { BatchList } from "@/components/batches/batch-list";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function BatchesPage() {
  return <Suspense fallback={<div className="container-page py-12"><LoadingSkeleton count={6} /></div>}><BatchList /></Suspense>;
}
