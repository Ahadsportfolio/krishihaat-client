import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function DashboardLoading() {
  return (
    <main className="min-h-screen bg-[#f7f8f4] px-4 py-10 sm:px-7">
      <div className="mx-auto max-w-6xl">
        <div className="skeleton mb-8 h-10 w-64 bg-emerald-50" />
        <LoadingSkeleton count={3} />
      </div>
    </main>
  );
}
