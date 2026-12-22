"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Banknote, ClipboardList, CreditCard, PackageCheck, ShoppingBag, Weight } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  EmptyTableRow, ErrorState, formatBDT, formatDate, LoadingState, PageHeading,
  StatCard, StatGrid, TableShell, tableHeadClass,
} from "@/components/dashboard/shared";

type OrderRecord = {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  farmName: string;
  quantityKg: number;
  totalAmount: number;
  harvestDate: string;
  status: string;
  paymentStatus: string;
  tranId: string;
  createdAt: string;
};

type PaymentRecord = {
  _id: string;
  cropName: string;
  amount: number;
  tranId: string;
  cardType: string;
  status: "VALID" | "FAILED" | "CANCELLED";
  createdAt: string;
};

type OrderStatus = "all" | "confirmed" | "dispatched" | "delivered" | "cancelled" | "failed";
const orderFilters: { value: OrderStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

export function UserOverview() {
  const { apiFetch } = useAuth();
  const [stats, setStats] = useState<{ totalOrders: number; activeOrders: number; totalKgPurchased: number; totalSpent: number } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setStats(await apiFetch("/orders/my/stats"));
      setError("");
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Could not load your order summary.");
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return (
    <>
      <PageHeading eyebrow="Buyer space" title="Your harvest overview" description="Keep an eye on your pre-orders and the fresh produce on its way to you." action={<Link href="/batches" className="btn rounded-full bg-emerald text-white hover:bg-emerald-dark">Explore harvests <ArrowRight size={17} /></Link>} />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : stats && (
        <StatGrid>
          <StatCard label="Total Orders" value={stats.totalOrders} icon={<ShoppingBag size={21} />} />
          <StatCard label="Active Orders" value={stats.activeOrders} detail="Pending, confirmed or on the way" icon={<PackageCheck size={21} />} />
          <StatCard label="Total Kg Purchased" value={`${stats.totalKgPurchased.toLocaleString()} kg`} icon={<Weight size={21} />} />
          <StatCard label="Total Spent (BDT)" value={formatBDT(stats.totalSpent)} icon={<Banknote size={21} />} />
        </StatGrid>
      )}
      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/dashboard/user/orders" className="group rounded-3xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="grid size-11 place-items-center rounded-2xl bg-emerald-soft text-emerald"><ClipboardList size={21} /></span>
          <h2 className="mt-4 text-xl font-extrabold">Track your orders</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Check fulfilment status, delivery details and payment state.</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald">View my orders <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
        </Link>
        <Link href="/dashboard/user/payments" className="group rounded-3xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber"><CreditCard size={21} /></span>
          <h2 className="mt-4 text-xl font-extrabold">Payment history</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Review payment confirmations and transaction references.</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald">View payments <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
        </Link>
      </section>
    </>
  );
}

export function UserOrders() {
  const { apiFetch } = useAuth();
  const [filter, setFilter] = useState<OrderStatus>("all");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const data = await apiFetch<{ orders: OrderRecord[] }>(`/orders/my${query}`);
      setOrders(data.orders);
      setError("");
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Could not load your orders.");
    } finally {
      setLoading(false);
    }
  }, [apiFetch, filter]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return (
    <>
      <PageHeading eyebrow="Buyer space" title="My orders" description="Follow each order from payment confirmation through delivery." />
      <div role="tablist" aria-label="Filter orders by status" className="mb-5 flex flex-wrap gap-2">
        {orderFilters.map(({ value, label }) => <button key={value} role="tab" aria-selected={filter === value} onClick={() => setFilter(value)} className={`btn btn-sm rounded-full ${filter === value ? "border-emerald bg-emerald text-white" : "border-border bg-white"}`}>{label}</button>)}
      </div>
      {loading ? <LoadingState label="Loading your orders…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : orders.length === 0 ? (
        <EmptyState title="No orders found" description={filter === "all" ? "When you pre-order a harvest, it will appear here." : `There are no ${filter} orders right now.`} />
      ) : (
        <>
          <div className="hidden md:block">
            <TableShell><thead><tr>{["Harvest", "Farm", "Quantity", "Total", "Harvest date", "Order status", "Payment"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
              {orders.map((order) => <tr key={order._id}>
                <td><div className="flex items-center gap-3"><span className="size-12 shrink-0 rounded-xl bg-cover bg-center" style={{ backgroundImage: `url("${order.image.replace(/["\\]/g, "")}")` }} /><div><p className="font-bold">{order.batchTitle}</p><p className="text-xs text-muted">{order.cropName}</p></div></div></td>
                <td>{order.farmName}</td><td>{order.quantityKg} kg</td><td className="font-bold">{formatBDT(order.totalAmount)}</td><td>{formatDate(order.harvestDate)}</td>
                <td><StatusBadge status={order.status} /></td><td><StatusBadge status={order.paymentStatus} /></td>
              </tr>)}
            </tbody></TableShell>
          </div>
          <div className="grid gap-3 md:hidden">{orders.map((order) => <article key={order._id} className="rounded-3xl border border-border bg-white p-4 shadow-sm">
            <div className="flex gap-3"><span className="size-16 shrink-0 rounded-2xl bg-cover bg-center" style={{ backgroundImage: `url("${order.image.replace(/["\\]/g, "")}")` }} /><div className="min-w-0 flex-1"><h2 className="truncate font-bold">{order.batchTitle}</h2><p className="text-sm text-muted">{order.cropName} · {order.farmName}</p><p className="mt-2 text-sm font-bold">{order.quantityKg} kg · {formatBDT(order.totalAmount)}</p></div></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-muted">Harvest {formatDate(order.harvestDate)}</span><div className="flex gap-1.5"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div></div>
          </article>)}</div>
        </>
      )}
    </>
  );
}

export function UserPayments() {
  const { apiFetch } = useAuth();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      const result = await apiFetch<{ payments: PaymentRecord[] }>("/payments/my");
      setPayments(result.payments);
      setError("");
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Could not load your payment history.");
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return (
    <>
      <PageHeading eyebrow="Buyer space" title="Payment history" description="A clear record of every transaction made for your harvest orders." />
      {loading ? <LoadingState label="Loading payment history…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : payments.length === 0 ? (
        <EmptyState title="No payments yet" description="Your successful and unsuccessful transactions will be listed here." />
      ) : (
        <>
          <div className="hidden md:block"><TableShell><thead><tr>{["Crop / harvest", "Amount", "Transaction ID", "Method", "Status", "Date"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
            {payments.map((payment) => <tr key={payment._id}><td className="font-semibold">{payment.cropName}</td><td className="font-bold">{formatBDT(payment.amount)}</td><td className="font-mono text-xs">{payment.tranId}</td><td>{payment.cardType || "SSLCommerz"}</td><td><StatusBadge status={payment.status} /></td><td>{formatDate(payment.createdAt)}</td></tr>)}
            {payments.length === 0 && <EmptyTableRow columns={6} message="No matching payments." />}
          </tbody></TableShell></div>
          <div className="grid gap-3 md:hidden">{payments.map((payment) => <article key={payment._id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4"><div><p className="font-bold">{payment.cropName}</p><p className="mt-1 text-xs text-muted">{formatDate(payment.createdAt)}</p></div><StatusBadge status={payment.status} /></div>
            <p className="mt-4 text-lg font-extrabold">{formatBDT(payment.amount)}</p><p className="mt-1 break-all font-mono text-xs text-muted">{payment.tranId}</p><p className="mt-2 text-xs text-muted">{payment.cardType || "SSLCommerz"}</p>
          </article>)}</div>
        </>
      )}
    </>
  );
}
