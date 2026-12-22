"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Package, ShieldCheck, Sprout } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { apiFetch } from "@/lib/api";
import { districts } from "@/lib/districts";
import type { Batch } from "@/lib/types";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "long", year: "numeric" }).format(new Date(date));
}

export function BatchDetail() {
  const params = useParams<{ id: string }>();
  const { user, isLoading, apiFetch: authFetch } = useAuth();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [quantity, setQuantity] = useState("");
  const [phone, setPhone] = useState<string | null>(null);
  const [district, setDistrict] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!params.id) return;
    let active = true;
    apiFetch<{ batch: Batch }>(`/batches/${encodeURIComponent(params.id)}`)
      .then((data) => active && setBatch(data.batch))
      .catch((error: unknown) => active && setLoadError(error instanceof Error ? error.message : "Batch not found."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [params.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const quantityNumber = Number(quantity);
  const total = useMemo(
    () => batch && Number.isSafeInteger(quantityNumber) && quantityNumber > 0
      ? quantityNumber * batch.pricePerKg + batch.deliveryCharge
      : 0,
    [batch, quantityNumber],
  );

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!batch) return;
    if (!user || user.role !== "user") {
      toast.error("Only buyer accounts can place orders.");
      return;
    }
    if (!Number.isSafeInteger(quantityNumber) || quantityNumber < batch.minOrderKg || quantityNumber > batch.availableKg) {
      toast.error(`Enter a whole number between ${batch.minOrderKg} and ${batch.availableKg} kg.`);
      return;
    }
    setSubmitting(true);
    try {
      const order = await authFetch<{ orderId: string; tranId: string; GatewayPageURL: string }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch._id,
          buyerPhone: phone ?? user.phone ?? "",
          deliveryAddress: address ?? user.address ?? "",
          deliveryDistrict: district ?? user.district ?? "",
          quantityKg: quantityNumber,
        }),
      });
      if (!order.GatewayPageURL) throw new Error("The payment provider did not return a checkout link.");
      window.location.assign(order.GatewayPageURL);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start your order.");
      setSubmitting(false);
    }
  }

  if (loading) return <div className="container-page py-12"><LoadingSkeleton count={1} /></div>;
  if (loadError || !batch) return <div className="container-page py-16"><EmptyState title="Harvest not found" description={loadError || "This batch may have been removed or the link is no longer available."} action={<Link href="/batches" className="btn rounded-full bg-emerald text-white">Browse harvests</Link>} /></div>;

  const harvestPassed = now !== null && new Date(batch.harvestDate).getTime() <= now;
  const canOrder = now !== null && batch.status === "open" && batch.availableKg >= batch.minOrderKg && !harvestPassed;
  const progress = batch.totalKg > 0 ? Math.max(0, Math.min(100, (batch.availableKg / batch.totalKg) * 100)) : 0;

  return (
    <div className="container-page py-10 sm:py-14">
      <Link href="/batches" className="inline-flex items-center gap-2 text-sm font-bold text-emerald hover:text-emerald-dark"><ArrowLeft size={17} />Back to harvests</Link>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)] xl:gap-10">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-emerald-50 sm:aspect-[16/9]">
            {batch.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={batch.image} alt={`${batch.cropName} harvest`} className="size-full object-cover" />
            ) : <div className="grain grid size-full place-items-center text-emerald"><Package size={56} /></div>}
            <div className="absolute left-5 top-5 flex gap-2"><StatusBadge status={batch.status === "open" && batch.availableKg === 0 ? "soldout" : batch.status} /><span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-emerald-dark">{batch.category}</span></div>
          </div>
          <div className="mt-7">
            <p className="text-sm font-bold uppercase tracking-[0.15em] text-emerald">{batch.cropName}</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">{batch.title}</h1>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-2"><MapPin size={16} />{batch.district}, Bangladesh</span>
              <span className="inline-flex items-center gap-2"><CalendarDays size={16} />Harvest {formatDate(batch.harvestDate)}</span>
            </div>
            <p className="mt-6 whitespace-pre-line leading-8 text-slate">{batch.description}</p>
          </div>
          <section className="mt-8 rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-end justify-between gap-3"><div><h2 className="font-display text-lg font-bold">Harvest availability</h2><p className="mt-1 text-sm text-muted">Reserve from this upcoming batch</p></div><p className="font-bold text-emerald">{batch.availableKg} <span className="font-medium text-muted">/ {batch.totalKg} kg</span></p></div>
            <progress className="progress progress-success mt-5 h-3 w-full" value={progress} max="100" aria-label={`${batch.availableKg} kg of ${batch.totalKg} kg available`} />
            <p className="mt-2 text-xs text-muted">{Math.round(progress)}% of this harvest is still available</p>
          </section>
          <section className="mt-5 rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-amber-soft text-amber"><Sprout /></span><div><p className="text-xs font-bold uppercase tracking-wider text-muted">Harvest partner</p><h2 className="font-display text-lg font-bold">{batch.farmName || batch.operatorName}</h2></div></div>
            <p className="mt-4 text-sm leading-6 text-muted">Listed by {batch.operatorName} · {batch.district}</p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-md sm:p-7">
            <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-muted">Price per kilogram</p><p className="mt-1 font-display text-3xl font-extrabold text-emerald">৳{batch.pricePerKg}<span className="text-base font-semibold text-muted"> / kg</span></p></div><ShieldCheck size={23} className="text-emerald" aria-label="Secure checkout" /></div>
            <div className="mt-5 flex justify-between border-t border-border pt-4 text-sm"><span className="text-muted">Minimum order</span><span className="font-bold">{batch.minOrderKg} kg</span></div>
            <div className="mt-3 flex justify-between text-sm"><span className="text-muted">Flat delivery</span><span className="font-bold">৳{batch.deliveryCharge}</span></div>
            {!canOrder ? (
              <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                {now === null ? "Checking harvest availability…" : batch.availableKg <= 0 ? "This harvest is sold out." : batch.availableKg < batch.minOrderKg && batch.status === "open" ? "The remaining harvest is below the minimum order quantity." : batch.status !== "open" ? `This batch is ${batch.status} and not accepting orders.` : "The harvest date has passed; ordering is closed."}
              </div>
            ) : isLoading ? (
              <div className="skeleton mt-6 h-14 rounded-full bg-emerald-50" aria-label="Checking account" />
            ) : !user ? (
              <div className="mt-6"><p className="mb-3 text-sm text-muted">Sign in with a buyer account to pre-order this harvest.</p><Link href={`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`} className="btn w-full rounded-full bg-emerald text-white">Pre-order now</Link></div>
            ) : user.role !== "user" ? (
              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate">Only buyers can place orders. Sign in with a buyer account to continue.</div>
            ) : (
              <form onSubmit={submitOrder} className="mt-6 space-y-4">
                <h2 className="font-display text-xl font-bold">Pre-order this harvest</h2>
                <p className="text-sm text-muted">{user.name} · {user.email}</p>
                <label className="form-control w-full"><span className="label-text mb-1.5 font-semibold">Phone number</span><input required minLength={5} maxLength={30} className="input input-bordered rounded-xl border-border" type="tel" value={phone ?? user.phone ?? ""} onChange={(event) => setPhone(event.target.value)} /></label>
                <label className="form-control w-full"><span className="label-text mb-1.5 font-semibold">Delivery district</span><select required className="select select-bordered rounded-xl border-border" value={district ?? user.district ?? ""} onChange={(event) => setDistrict(event.target.value)}><option value="">Choose a district</option>{districts.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
                <label className="form-control w-full"><span className="label-text mb-1.5 font-semibold">Delivery address</span><textarea required minLength={3} maxLength={300} className="textarea textarea-bordered min-h-20 rounded-xl border-border" value={address ?? user.address ?? ""} onChange={(event) => setAddress(event.target.value)} placeholder="House, road, area..." /></label>
                <label className="form-control w-full"><span className="label-text mb-1.5 font-semibold">Quantity (whole kg)</span><input required type="number" min={batch.minOrderKg} max={batch.availableKg} step={1} inputMode="numeric" className="input input-bordered rounded-xl border-border" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder={`At least ${batch.minOrderKg} kg`} /></label>
                <div className="rounded-xl border border-border bg-[#f5f8f3] p-4 text-sm">
                  <div className="flex justify-between"><span className="text-muted">Produce</span><span>{quantityNumber > 0 ? `${quantityNumber} × ৳${batch.pricePerKg}` : "—"}</span></div>
                  <div className="mt-2 flex justify-between"><span className="text-muted">Delivery</span><span>৳{batch.deliveryCharge}</span></div>
                  <div className="mt-3 flex justify-between border-t border-border pt-3 font-extrabold"><span>Total</span><span className="text-emerald">৳{total.toLocaleString("en-BD")}</span></div>
                </div>
                <button type="submit" disabled={submitting || !quantity || Number(quantity) < batch.minOrderKg || Number(quantity) > batch.availableKg || !Number.isSafeInteger(Number(quantity))} className="btn min-h-12 w-full rounded-xl border-0 bg-emerald text-white hover:bg-emerald-dark disabled:bg-slate-300">{submitting ? <span className="loading loading-spinner" /> : "Continue to secure payment"}</button>
                <p className="text-center text-xs leading-5 text-muted">Your total is recalculated securely by the server before checkout.</p>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
