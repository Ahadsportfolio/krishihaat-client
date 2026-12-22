"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, CircleX, Clock3 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { StatusBadge } from "@/components/ui/status-badge";

type OrderSummary = {
  tranId: string;
  batchTitle: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};

export function PaymentResult({ kind }: { kind: "success" | "fail" | "cancel" }) {
  const searchParams = useSearchParams();
  const { user, isLoading, apiFetch } = useAuth();
  const tranId = searchParams.get("tranId");
  const refundPending = searchParams.get("refund") === "pending";
  const batchId = searchParams.get("batchId");
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    if (kind !== "success" || !tranId || !user || isLoading) return;
    let active = true;
    apiFetch<{ order: OrderSummary }>(`/orders/by-tran/${encodeURIComponent(tranId)}`)
      .then((result) => active && setOrder(result.order))
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : "Order details could not be loaded.";
        setOrderError(message);
        toast.info("Payment was processed, but order details could not be retrieved.");
      });
    return () => { active = false; };
  }, [kind, tranId, user, isLoading, apiFetch]);

  if (kind === "success") {
    return (
      <div className="container-page py-16">
        <section className={`mx-auto max-w-2xl rounded-[2rem] border p-7 text-center shadow-sm sm:p-10 ${refundPending ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-white"}`}>
          <span className={`mx-auto grid size-16 place-items-center rounded-full ${refundPending ? "bg-amber-100 text-amber-900" : "bg-emerald-soft text-emerald"}`}>{refundPending ? <Clock3 size={30} /> : <CheckCircle2 size={32} />}</span>
          {refundPending ? (
            <>
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.15em] text-amber-900">Refund pending</p>
              <h1 className="mt-2 font-display text-3xl font-extrabold">This harvest sold out while you were checking out.</h1>
              <p className="mt-4 leading-7 text-amber-950">Your payment was validated, but the remaining quantity was reserved by another buyer. Your order is marked for a refund; the valid payment record has been retained for follow-up.</p>
            </>
          ) : (
            <>
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.15em] text-emerald">Payment complete</p>
              <h1 className="mt-2 font-display text-3xl font-extrabold">Your harvest is confirmed.</h1>
              <p className="mt-4 leading-7 text-muted">Thanks for ordering directly from a farmer. Your order details are below when available.</p>
            </>
          )}
          {order && <div className="mt-7 rounded-2xl bg-white p-5 text-left"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{order.batchTitle}</p><p className="mt-1 text-sm text-muted">{order.quantityKg} kg · ৳{order.totalAmount.toLocaleString("en-BD")}</p></div><StatusBadge status={order.paymentStatus} /></div><p className="mt-3 break-all text-xs text-muted">Transaction: {order.tranId}</p></div>}
          {orderError && <p className="mt-4 text-sm text-muted">{orderError}</p>}
          {tranId && !order && <p className="mt-5 break-all text-xs text-muted">Transaction reference: {tranId}</p>}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href={user ? "/dashboard/user/orders" : "/batches"} className="btn rounded-full bg-emerald text-white">{user ? "View my orders" : "Browse harvests"}<ArrowRight size={17} /></Link><Link href="/batches" className="btn btn-outline rounded-full border-border">Explore more harvests</Link></div>
        </section>
      </div>
    );
  }

  return (
    <div className="container-page py-16">
      <section className="mx-auto max-w-2xl rounded-[2rem] border border-border bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-rose-100 text-rose-900"><CircleX size={31} /></span>
        <p className="mt-5 text-sm font-bold uppercase tracking-[0.15em] text-rose-900">{kind === "cancel" ? "Checkout cancelled" : "Payment not completed"}</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">{kind === "cancel" ? "No worries — you can try again." : "Your payment didn’t go through."}</h1>
        <p className="mt-4 leading-7 text-muted">You haven’t been charged for this attempt. You can return to the harvest and start a new checkout whenever you’re ready.</p>
        {tranId && <p className="mt-5 break-all text-xs text-muted">Transaction reference: {tranId}</p>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {batchId ? <Link href={`/batches/${encodeURIComponent(batchId)}`} className="btn rounded-full bg-emerald text-white">Return to this harvest<ArrowRight size={17} /></Link> : <Link href="/batches" className="btn rounded-full bg-emerald text-white">Browse harvests<ArrowRight size={17} /></Link>}
          <Link href="/dashboard/user/orders" className="btn btn-outline rounded-full border-border">View my orders</Link>
        </div>
      </section>
    </div>
  );
}
