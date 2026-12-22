import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function MainLoading() {
  return <div className="container-page py-16"><div className="skeleton mb-8 h-12 w-1/2 bg-emerald-50" /><LoadingSkeleton count={3} /></div>;
}
