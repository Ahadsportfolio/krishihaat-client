"use client";

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { BatchCard } from "@/components/batch-card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { districts } from "@/lib/districts";
import type { BatchPage } from "@/lib/types";

const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

export function BatchList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTimerRef = useRef<number | null>(null);
  const [result, setResult] = useState<BatchPage | null>(null);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<{ query: string; message: string } | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (document.activeElement !== searchInputRef.current && searchInputRef.current) {
      searchInputRef.current.value = searchParams.get("search") ?? "";
    }
  }, [searchParams]);

  const applyParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(queryString);
      if (value) params.set(key, value);
      else params.delete(key);
      params.set("page", "1");
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, queryString, router],
  );

  useEffect(() => () => {
    if (searchTimerRef.current !== null) window.clearTimeout(searchTimerRef.current);
  }, []);

  function changeSearch(event: ChangeEvent<HTMLInputElement>) {
    const value = event.currentTarget.value;
    if (searchTimerRef.current !== null) window.clearTimeout(searchTimerRef.current);
    searchTimerRef.current = window.setTimeout(() => {
      const currentSearch = searchParams.get("search") ?? "";
      if (value.trim() !== currentSearch) applyParam("search", value.trim());
    }, 350);
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(queryString);
    params.set("status", "open");
    params.set("limit", "9");
    apiFetch<BatchPage>(`/batches?${params.toString()}`)
      .then((data) => {
        if (active) {
          setResult(data);
          setRequestError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) setRequestError({
          query: queryString,
          message: cause instanceof Error ? cause.message : "Batches could not be loaded.",
        });
      })
      .finally(() => active && setLoadedQuery(queryString));
    return () => {
      active = false;
    };
  }, [queryString, retry]);

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const totalPages = result?.totalPages ?? 0;
  const loading = loadedQuery !== queryString;
  const error = requestError?.query === queryString ? requestError.message : "";
  const hasFilters = useMemo(
    () => ["search", "category", "district", "sort"].some((key) => Boolean(searchParams.get(key))),
    [searchParams],
  );

  function changePage(nextPage: number) {
    const params = new URLSearchParams(queryString);
    params.set("page", String(nextPage));
    router.push(`${pathname}?${params.toString()}`, { scroll: true });
  }

  function clearFilters() {
    if (searchTimerRef.current !== null) window.clearTimeout(searchTimerRef.current);
    if (searchInputRef.current) searchInputRef.current.value = "";
    router.push(pathname);
  }

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald">Harvest marketplace</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">Find your next fresh pick.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">Explore upcoming harvests from farmer groups around Bangladesh. Filter by what you love, where it grows, and when it arrives.</p>
      </div>

      <section className="mt-9 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5" aria-label="Filter batches">
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(150px,1fr))]">
          <label className="input input-bordered flex h-12 items-center gap-2 rounded-xl border-border bg-white">
            <Search size={18} className="text-muted" />
            <span className="sr-only">Search harvest batches</span>
            <input ref={searchInputRef} className="grow" type="search" defaultValue={searchParams.get("search") ?? ""} onChange={changeSearch} placeholder="Search crop or harvest..." />
          </label>
          <label className="select select-bordered h-12 rounded-xl border-border bg-white">
            <span className="sr-only">Filter by crop category</span>
            <select value={searchParams.get("category") ?? ""} onChange={(event) => applyParam("category", event.target.value)}>
              <option value="">All categories</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label className="select select-bordered h-12 rounded-xl border-border bg-white">
            <span className="sr-only">Filter by district</span>
            <select value={searchParams.get("district") ?? ""} onChange={(event) => applyParam("district", event.target.value)}>
              <option value="">All districts</option>
              {districts.map((district) => <option key={district} value={district}>{district}</option>)}
            </select>
          </label>
          <label className="select select-bordered h-12 rounded-xl border-border bg-white">
            <span className="sr-only">Sort batches</span>
            <select value={searchParams.get("sort") ?? "newest"} onChange={(event) => applyParam("sort", event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="harvest-asc">Harvest: soonest</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-muted">
          <span className="inline-flex items-center gap-2"><SlidersHorizontal size={15} />Search and filters update the harvest list</span>
          {hasFilters && <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 font-bold text-emerald hover:text-emerald-dark"><X size={15} />Clear filters</button>}
        </div>
      </section>

      <div className="mt-8 flex items-center justify-between">
        <p aria-live="polite" className="font-semibold text-slate">{loading ? "Finding harvests…" : `${result?.total ?? 0} upcoming ${result?.total === 1 ? "harvest" : "harvests"}`}</p>
        {result && result.totalPages > 0 && <p className="text-sm text-muted">Page {result.page} of {result.totalPages}</p>}
      </div>

      <div className="mt-5">
        {loading ? <LoadingSkeleton count={6} /> : error ? (
          <EmptyState title="We couldn't load the harvests" description={error} action={<button type="button" className="btn rounded-full bg-emerald text-white" onClick={() => setRetry((value) => value + 1)}>Try again</button>} />
        ) : result?.batches.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{result.batches.map((batch, index) => <BatchCard key={batch._id} batch={batch} index={index} />)}</div>
        ) : (
          <EmptyState title="No harvests match those filters" description="Try another crop, district, or search term. New harvests are added throughout the season." action={hasFilters ? <button onClick={clearFilters} className="btn rounded-full bg-emerald text-white">Clear filters</button> : <Link href="/" className="btn rounded-full bg-emerald text-white">Back to home</Link>} />
        )}
      </div>

      {!loading && result && totalPages > 1 && (
        <nav aria-label="Batch pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)} className="btn btn-outline min-h-11 rounded-xl border-border disabled:opacity-40">Previous</button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <button key={pageNumber} type="button" aria-current={page === pageNumber ? "page" : undefined} onClick={() => changePage(pageNumber)} className={`btn size-11 rounded-xl border-0 ${page === pageNumber ? "bg-emerald text-white" : "bg-white text-slate hover:bg-emerald-soft"}`}>{pageNumber}</button>
          ))}
          <button type="button" disabled={page >= totalPages} onClick={() => changePage(page + 1)} className="btn btn-outline min-h-11 rounded-xl border-border disabled:opacity-40">Next</button>
        </nav>
      )}
    </div>
  );
}
