"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, Package, Sprout } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Batch } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function BatchCard({ batch, index = 0 }: { batch: Batch; index?: number }) {
  const soldOut = batch.availableKg <= 0;
  const availability = batch.totalKg > 0
    ? Math.max(0, Math.min(100, (batch.availableKg / batch.totalKg) * 100))
    : 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.24) }}
      whileHover={{ y: -5 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <Link href={`/batches/${batch._id}`} aria-label={`View ${batch.title}`} className="relative block aspect-[16/10] overflow-hidden bg-emerald-50">
        {batch.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={batch.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="grain grid h-full place-items-center text-emerald"><Package size={40} aria-hidden="true" /></div>
        )}
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-dark shadow-sm">{batch.category}</span>
          <StatusBadge status={soldOut ? "soldout" : batch.status} className="shadow-sm" />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-emerald"><Sprout size={14} aria-hidden="true" />{batch.cropName}<span className="text-muted">·</span><MapPin size={13} aria-hidden="true" />{batch.district}</p>
        <h3 className="mt-2 line-clamp-2 min-h-14 text-lg font-bold leading-7">
          <Link href={`/batches/${batch._id}`} className="hover:text-emerald">{batch.title}</Link>
        </h3>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" />{dateFormatter.format(new Date(batch.harvestDate))}</span>
        </div>
        <div className="mt-auto pt-5">
          <div className="border-t border-border pt-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Price per kg</p>
                <p className="tabular-nums text-xl font-extrabold text-emerald">৳{batch.pricePerKg}<span className="text-xs font-medium text-muted"> / kg</span></p>
              </div>
              <p className="text-right text-sm font-semibold text-slate">{batch.availableKg.toLocaleString()} kg <span className="block text-xs font-normal text-muted">available</span></p>
            </div>
            <div className="mt-3" aria-label={`${Math.round(availability)}% of the harvest is available`}>
              <div className="h-1.5 overflow-hidden rounded-full bg-emerald-100">
                <div className="h-full rounded-full bg-emerald transition-[width]" style={{ width: `${availability}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-muted">{Math.round(availability)}% of harvest remaining</p>
            </div>
          </div>
          <p className="mt-3 truncate text-xs font-medium text-muted">{batch.farmName || batch.operatorName}</p>
          <Link
            href={`/batches/${batch._id}`}
            aria-disabled={soldOut}
            className={`btn mt-4 min-h-11 w-full rounded-xl border-0 ${soldOut ? "pointer-events-none bg-slate-100 text-slate-500" : "bg-emerald text-white hover:bg-emerald-dark"}`}
          >
            {soldOut ? "Sold out" : "View details"}
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
