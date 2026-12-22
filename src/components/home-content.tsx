"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Apple, ArrowRight, BadgeCheck, Carrot, ChevronRight, Fish, HandCoins, PackageCheck, ShoppingBasket, Sprout, Truck, Wheat } from "lucide-react";
import { toast } from "sonner";
import { BatchCard } from "@/components/batch-card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { apiFetch } from "@/lib/api";
import type { Batch, BatchPage } from "@/lib/types";

const steps = [
  { icon: ShoppingBasket, title: "Choose a harvest", copy: "Discover what's growing across Bangladesh and choose a batch you love." },
  { icon: Sprout, title: "Pre-order by kg", copy: "Reserve the exact quantity you need before the harvest begins." },
  { icon: HandCoins, title: "Pay securely", copy: "Pay online with a trusted, protected checkout experience." },
  { icon: Truck, title: "Receive it fresh", copy: "Your farmer prepares your order and delivers it after harvest." },
];

const cropCategories = [
  { name: "Seasonal fruit", value: "Fruit", description: "Sweet harvests picked for the season.", icon: Apple },
  { name: "Fresh vegetables", value: "Vegetable", description: "Everyday greens from local growers.", icon: Carrot },
  { name: "Rice & grains", value: "Rice & Grain", description: "Staples grown with care across Bangladesh.", icon: Wheat },
  { name: "Fish & more", value: "Fish", description: "A broader taste of our local harvest.", icon: Fish },
];

export function HomeContent() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<BatchPage>("/batches?status=open&availableOnly=true&limit=6")
      .then((result) => active && setBatches(result.batches))
      .catch((cause: unknown) => {
        if (!active) return;
        setError(true);
        toast.error(cause instanceof Error ? cause.message : "Harvests could not be loaded.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#eef4e9]">
        <div className="absolute inset-0 -z-10 opacity-55">
          <div className="grain absolute inset-0" />
          <div className="absolute -right-36 -top-48 size-[38rem] rounded-full bg-amber-200/35 blur-3xl" />
          <div className="absolute -bottom-72 -left-48 size-[42rem] rounded-full bg-emerald-200/45 blur-3xl" />
        </div>
        <div className="container-page grid min-h-[590px] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald/15 bg-white/75 px-4 py-2 text-sm font-bold text-emerald-dark"><Sprout size={16} />A closer connection to your food</span>
            <h1 className="text-balance mt-6 max-w-2xl font-display text-5xl font-extrabold leading-[1.08] text-[#173b2b] sm:text-6xl lg:text-[4.25rem]">Pre-order this season&apos;s harvest, <span className="text-emerald">straight from the farmer.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate">Know where your food comes from. Reserve fresh seasonal produce directly from verified farmer groups across Bangladesh.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/batches" className="btn min-h-14 rounded-full border-0 bg-emerald px-7 text-base text-white shadow-lg shadow-emerald/15 hover:bg-emerald-dark">Browse harvests<ArrowRight size={18} /></Link>
              <Link href="/register" className="btn min-h-14 rounded-full border border-emerald/25 bg-white/80 px-7 text-base text-emerald-dark hover:bg-white">Sell your harvest</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-slate">
              <span className="inline-flex items-center gap-2"><BadgeCheck size={18} className="text-emerald" />Verified farmer groups</span>
              <span className="inline-flex items-center gap-2"><PackageCheck size={18} className="text-emerald" />Transparent pre-orders</span>
              <span className="inline-flex items-center gap-2"><HandCoins size={18} className="text-emerald" />SSLCommerz secured</span>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.75, delay: 0.12 }} className="relative mx-auto w-full max-w-xl">
            <div className="absolute -left-5 top-8 z-10 hidden rounded-2xl border border-white/80 bg-white p-4 shadow-xl sm:block">
              <p className="text-xs font-semibold text-muted">A fairer path from</p><p className="mt-1 font-display font-extrabold text-emerald">farm to family</p>
            </div>
            <div className="overflow-hidden rounded-[2rem] border-[10px] border-white/80 bg-[#d6e3cd] shadow-2xl shadow-emerald/15">
              <div role="img" aria-label="Fresh green produce ready for harvest" className="grain relative flex aspect-[4/3] items-end overflow-hidden bg-[radial-gradient(ellipse_at_65%_30%,#d7a858_0%,#d7a858_12%,transparent_12%),radial-gradient(ellipse_at_36%_45%,#63834f_0%,#63834f_23%,transparent_24%),radial-gradient(ellipse_at_67%_67%,#8ea26d_0%,#8ea26d_28%,transparent_29%),linear-gradient(145deg,#ecdfb9,#b7c89c_54%,#76966a)] p-6 sm:p-9">
                <div className="absolute left-[14%] top-[24%] size-28 rounded-full bg-amber-400/80 shadow-[inset_-12px_-14px_0_#bd751b] sm:size-36" />
                <div className="absolute right-[16%] top-[20%] size-24 rounded-full bg-[#e8bc54] shadow-[inset_-9px_-12px_0_#b27b26] sm:size-32" />
                <div className="absolute bottom-[24%] left-[34%] size-24 rounded-full bg-[#eaaa3d] shadow-[inset_-9px_-12px_0_#ae6320] sm:size-32" />
                <div className="relative z-10 w-full rounded-2xl border border-white/70 bg-white/90 p-5 backdrop-blur">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald">A more thoughtful market</p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#173b2b]">Good food has a good beginning.</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-2 rounded-2xl bg-emerald px-5 py-4 text-white shadow-xl sm:-right-6">
              <p className="text-xs text-white/75">Rooted in Bangladesh</p><p className="mt-0.5 font-display text-lg font-bold">64 districts, one community</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-page py-20 sm:py-24">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald">Picked for the season</p><h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Open harvest batches</h2><p className="mt-2 text-muted">Reserve a little closer to the source.</p></div>
          <Link href="/batches" className="group inline-flex items-center gap-1 font-bold text-emerald hover:text-emerald-dark">View all batches<ChevronRight size={18} className="transition-transform group-hover:translate-x-1" /></Link>
        </div>
        {loading ? <LoadingSkeleton count={6} /> : error ? (
          <EmptyState title="Harvests are taking a short break" description="We couldn’t reach the harvest list just now. Please refresh or explore all batches." action={<Link href="/batches" className="btn rounded-full bg-emerald text-white">Explore batches</Link>} />
        ) : batches.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{batches.map((batch, index) => <BatchCard batch={batch} index={index} key={batch._id} />)}</div>
        ) : <EmptyState title="The next harvest is on its way" description="There are no open harvest batches just yet. Check back soon or meet our community." action={<Link href="/about" className="btn rounded-full bg-emerald text-white">How it works</Link>} />}
      </section>

      <section className="bg-[#f0f4ed] py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald">Simple by nature</p><h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">How KrishiHaat works</h2><p className="mt-3 leading-7 text-muted">From the first sprout to the final delivery, we make a direct connection feel easy.</p></div>
          <div className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div aria-hidden="true" className="absolute left-[12%] right-[12%] top-6 hidden h-px bg-emerald/20 lg:block" />
            {steps.map(({ icon: Icon, title, copy }, index) => (
              <motion.article key={title} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} className="relative z-10 rounded-2xl border border-border bg-white p-6 transition-shadow hover:shadow-md">
                <span className="absolute right-5 top-5 grid size-8 place-items-center rounded-full bg-emerald text-xs font-extrabold text-white">{index + 1}</span>
                <div className="grid size-12 place-items-center rounded-2xl bg-emerald-soft text-emerald"><Icon size={22} /></div>
                <h3 className="mt-5 font-display text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald">A taste of the season</p><h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Explore what grows here</h2></div>
          <p className="max-w-md text-sm leading-6 text-muted">Discover the variety of crops and communities behind each harvest.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cropCategories.map(({ name, value, description, icon: Icon }) => (
            <Link key={value} href={`/batches?category=${encodeURIComponent(value)}`} className="group rounded-2xl border border-border bg-white p-5 transition-all hover:-translate-y-1 hover:border-emerald/30 hover:shadow-md">
              <span className="grid size-11 place-items-center rounded-xl bg-amber-soft text-amber"><Icon size={21} aria-hidden="true" /></span>
              <h3 className="mt-4 font-display text-lg font-bold">{name}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald">Explore batches <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-20">
        <div className="grid items-center gap-9 rounded-[2rem] bg-[#143e2b] px-7 py-10 text-white sm:px-12 sm:py-14 lg:grid-cols-[1fr_auto]">
          <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-amber-200">A little more meaning in every meal</p><h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">When you pre-order, farmers can plan with confidence.</h2><p className="mt-4 max-w-2xl leading-7 text-white/75">Your early commitment helps farmer groups plan harvest quantities, reduce waste, and bring fresh produce to the people who value it.</p></div>
          <Link href="/about" className="btn min-h-12 rounded-full border-0 bg-amber-200 px-6 text-[#2e260f] hover:bg-amber-100">Our approach<ArrowRight size={17} /></Link>
        </div>
      </section>
    </>
  );
}
