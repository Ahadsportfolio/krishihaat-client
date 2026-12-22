"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, Package } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Batch } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function BatchCard({ batch, index = 0 }: { batch: Batch; index?: number }) {
  const soldOut = batch.availableKg <= 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.24) }}
      whileHover={{ y: -5 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-[0_8px_32px_rgba(28,54,39,0.05)] transition-shadow hover:shadow-[0_18px_48px_rgba(28,54,39,0.12)]"
    >
      <Link href={`/batches/${batch._id}`} aria-label={`View ${batch.title}`} className="relative block h-52 overflow-hidden bg-emerald-50">
        {batch.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={batch.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="grain grid h-full place-items-center text-emerald"><Package size={40} /></div>
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-emerald-dark">{batch.category}</span>
          {soldOut && <StatusBadge status="soldout" />}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald">{batch.cropName}</p>
        <h3 className="mt-2 line-clamp-2 min-h-14 text-lg font-bold leading-7">
          <Link href={`/batches/${batch._id}`} className="hover:text-emerald">{batch.title}</Link>
        </h3>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{batch.district}</span>
          <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} />{dateFormatter.format(new Date(batch.harvestDate))}</span>
        </div>
        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-border pt-4">
            <div>
              <p className="text-xs text-muted">From</p>
              <p className="text-xl font-extrabold text-emerald">৳{batch.pricePerKg}<span className="text-xs font-medium text-muted"> / kg</span></p>
            </div>
            <p className="text-right text-sm font-semibold text-slate">{batch.availableKg.toLocaleString()} kg <span className="block text-xs font-normal text-muted">available</span></p>
          </div>
          <p className="mt-3 truncate text-xs text-muted">{batch.farmName || batch.operatorName}</p>
          <Link
            href={`/batches/${batch._id}`}
            aria-disabled={soldOut}
            className={`btn mt-4 min-h-11 w-full rounded-full border-0 ${soldOut ? "pointer-events-none bg-slate-100 text-slate-500" : "bg-emerald text-white hover:bg-emerald-dark"}`}
          >
            {soldOut ? "Sold out" : "View details"}
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
