import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function BatchesLoading() {
  return <div className="container-page py-12"><div className="skeleton mb-7 h-12 w-2/3 bg-emerald-50" /><div className="skeleton mb-8 h-24 w-full rounded-3xl bg-emerald-50" /><LoadingSkeleton count={6} /></div>;
}
