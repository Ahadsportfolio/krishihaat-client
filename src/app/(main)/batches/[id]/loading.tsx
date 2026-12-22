import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function BatchDetailsLoading() {
  return <div className="container-page grid gap-8 py-12 lg:grid-cols-[1.2fr_0.8fr]"><div><div className="skeleton h-96 rounded-[2rem] bg-emerald-50" /><div className="skeleton mt-6 h-36 rounded-3xl bg-emerald-50" /></div><LoadingSkeleton count={1} /></div>;
}
