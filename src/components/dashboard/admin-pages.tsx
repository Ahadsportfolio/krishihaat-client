"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Banknote, Boxes, Pencil, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useAuth } from "@/components/providers/auth-provider";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Batch } from "@/lib/types";
import {
  EmptyTableRow, ErrorState, formatBDT, formatDate, FormField, inputClass,
  LoadingState, PageHeading, selectClass, StatCard, StatGrid, TableShell,
  tableHeadClass, textareaClass,
} from "@/components/dashboard/shared";

type AdminStats = {
  totalUsers: number; totalOperators: number; pendingOperators: number; totalBatches: number;
  totalRevenue: number; revenueByCategory: { category: string; revenue: number; orders: number }[];
  ordersPerMonth: { month: string; orders: number; revenue: number }[];
};
type CropRecord = { _id: string; name: string; category: string; image: string; season: string; description: string; isActive: boolean };
type UserRecord = { _id: string; name: string; email: string; image?: string; role: "user" | "operator" | "admin"; district?: string; farmName?: string; isVerified?: boolean; createdAt: string };
type AdminPayment = { _id: string; cropName: string; buyerEmail: string; operatorEmail: string; tranId: string; amount: number; status: string; cardType: string; createdAt: string };
const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

export function AdminOverview() {
  const { apiFetch } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { setStats(await apiFetch<AdminStats>("/admin/stats")); setError(""); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load platform analytics."); }
    finally { setLoading(false); }
  }, [apiFetch]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return (
    <>
      <PageHeading eyebrow="Platform administration" title="Platform overview" description="Live marketplace metrics and revenue performance from the KrishiHaat platform." />
      {loading ? <LoadingState label="Loading platform analytics…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : stats && (
        <>
          <StatGrid>
            <StatCard label="Total Users" value={stats.totalUsers} icon={<Users size={21} />} />
            <StatCard label="Total Operators" value={stats.totalOperators} detail={`${stats.pendingOperators} awaiting verification`} icon={<ShieldCheck size={21} />} />
            <StatCard label="Total Batches" value={stats.totalBatches} icon={<Boxes size={21} />} />
            <StatCard label="Total Revenue (BDT)" value={formatBDT(stats.totalRevenue)} icon={<Banknote size={21} />} />
          </StatGrid>
          <section className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald">Verified transactions</p><h2 className="mt-1 text-xl font-extrabold">Revenue by crop category</h2></div>
              <p className="text-sm text-muted">Revenue in BDT</p>
            </div>
            {stats.revenueByCategory.length === 0 ? <p className="py-12 text-center text-sm text-muted">Revenue chart will appear after the first valid payment.</p> : (
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.revenueByCategory} margin={{ top: 12, right: 12, left: 8, bottom: 8 }}>
                    <CartesianGrid stroke="#e5e9e2" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="category" tick={{ fill: "#4d5d52", fontSize: 12 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: "#4d5d52", fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value: number) => value >= 1000 ? `৳${Math.round(value / 1000)}k` : `৳${value}`} />
                    <Tooltip formatter={(value) => [formatBDT(Number(value)), "Revenue"]} cursor={{ fill: "#f5f8f3" }} contentStyle={{ backgroundColor: "#fff", borderRadius: 16, border: "1px solid #e5e9e2", boxShadow: "0 12px 32px rgba(12, 41, 24, 0.12)", padding: "12px 16px" }} />
                    <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]} maxBarSize={60}>
                      {stats.revenueByCategory.map((entry, index) => <Cell key={entry.category} fill={index % 2 === 0 ? "#166534" : "#d97706"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link href="/dashboard/admin/users" className="rounded-3xl border border-border bg-white p-5 hover:border-emerald"><p className="font-bold">Review operator accounts</p><p className="mt-1 text-sm text-muted">{stats.pendingOperators} pending verification</p></Link>
            <Link href="/dashboard/admin/transactions" className="rounded-3xl border border-border bg-white p-5 hover:border-emerald"><p className="font-bold">Review transactions</p><p className="mt-1 text-sm text-muted">View valid, failed and cancelled payments</p></Link>
          </div>
        </>
      )}
    </>
  );
}

type CropForm = { name: string; category: string; image: string; season: string; description: string };
const emptyCropForm: CropForm = { name: "", category: "", image: "", season: "", description: "" };

function CropDialog({ crop, onClose, onSaved }: { crop: CropRecord | null; onClose: () => void; onSaved: () => void }) {
  const { apiFetch } = useAuth();
  const [form, setForm] = useState<CropForm>(crop ? {
    name: crop.name, category: crop.category, image: crop.image, season: crop.season, description: crop.description,
  } : emptyCropForm);
  const [saving, setSaving] = useState(false);
  const update = (key: keyof CropForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiFetch(crop ? `/crops/${crop._id}` : "/crops", {
        method: crop ? "PATCH" : "POST",
        body: JSON.stringify({ ...form, name: form.name.trim(), season: form.season.trim(), description: form.description.trim(), image: form.image.trim() }),
      });
      toast.success(crop ? "Crop updated." : "Crop added.");
      onSaved();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not save crop."); }
    finally { setSaving(false); }
  }
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-slate-950/55 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="crop-dialog-title" className="my-auto w-full max-w-xl rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-center justify-between"><h2 id="crop-dialog-title" className="text-2xl font-extrabold">{crop ? "Edit crop" : "Add crop"}</h2><button className="btn btn-ghost btn-sm rounded-full" onClick={onClose}>Close</button></div>
        <form onSubmit={submit} className="space-y-4">
          <FormField label="Crop name"><input className={inputClass} value={form.name} required onChange={(event) => update("name", event.target.value)} /></FormField>
          <FormField label="Category"><select className={selectClass} value={form.category} required onChange={(event) => update("category", event.target.value)}><option value="">Choose category</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></FormField>
          <FormField label="Image URL"><input className={inputClass} type="url" value={form.image} required onChange={(event) => update("image", event.target.value)} /></FormField>
          <FormField label="Season"><input className={inputClass} value={form.season} required onChange={(event) => update("season", event.target.value)} placeholder="e.g. April–June" /></FormField>
          <FormField label="Description"><textarea className={textareaClass} value={form.description} required onChange={(event) => update("description", event.target.value)} /></FormField>
          <div className="flex justify-end gap-3 pt-2"><button type="button" className="btn rounded-full" onClick={onClose}>Cancel</button><button type="submit" disabled={saving} className="btn rounded-full bg-emerald text-white">{saving ? "Saving…" : crop ? "Save changes" : "Add crop"}</button></div>
        </form>
      </section>
    </div>
  );
}

export function AdminCrops() {
  const { apiFetch } = useAuth();
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<CropRecord | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<CropRecord | null>(null);
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    try { const result = await apiFetch<{ crops: CropRecord[] }>("/crops"); setCrops(result.crops); setError(""); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load crops."); }
    finally { setLoading(false); }
  }, [apiFetch]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function toggle(crop: CropRecord) {
    setBusy(crop._id);
    try {
      await apiFetch(`/crops/${crop._id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: !crop.isActive }) });
      toast.success(`Crop ${crop.isActive ? "deactivated" : "activated"}.`);
      await load();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not update crop status."); }
    finally { setBusy(""); }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(deleting._id);
    try {
      await apiFetch(`/crops/${deleting._id}`, { method: "DELETE" });
      toast.success("Crop deleted.");
      setDeleting(null);
      await load();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not delete crop."); }
    finally { setBusy(""); }
  }

  return (
    <>
      <PageHeading eyebrow="Catalog management" title="Manage crops" description="Maintain the master crop catalog used in operator batch listings." action={<button className="btn rounded-full bg-emerald text-white" onClick={() => setEditing(null)}><Plus size={17} /> Add crop</button>} />
      {loading ? <LoadingState label="Loading crop catalog…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : crops.length === 0 ? <EmptyState title="No crops yet" description="Create the first crop to let operators publish harvest batches." /> : (
        <>
          <div className="hidden md:block"><TableShell><thead><tr>{["Crop", "Category", "Season", "Status", "Actions"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
            {crops.map((crop) => <tr key={crop._id}><td><p className="font-bold">{crop.name}</p><p className="max-w-sm truncate text-xs text-muted">{crop.description}</p></td><td>{crop.category}</td><td>{crop.season}</td><td><StatusBadge status={crop.isActive ? "open" : "cancelled"} /></td>
              <td><div className="flex flex-wrap gap-2"><button className="btn btn-xs rounded-full" disabled={Boolean(busy)} onClick={() => setEditing(crop)}><Pencil size={13} /> Edit</button><button className="btn btn-xs rounded-full" disabled={Boolean(busy)} onClick={() => void toggle(crop)}>{crop.isActive ? "Deactivate" : "Activate"}</button><button className="btn btn-xs rounded-full text-rose-800" disabled={Boolean(busy)} onClick={() => setDeleting(crop)}><Trash2 size={13} /> Delete</button></div></td>
            </tr>)}
          </tbody></TableShell></div>
          <div className="grid gap-3 md:hidden">{crops.map((crop) => <article key={crop._id} className="rounded-3xl border border-border bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{crop.name}</h2><p className="text-sm text-muted">{crop.category} · {crop.season}</p></div><StatusBadge status={crop.isActive ? "open" : "cancelled"} /></div><p className="mt-3 text-sm text-muted">{crop.description}</p><div className="mt-4 flex flex-wrap gap-2"><button className="btn btn-sm rounded-full" onClick={() => setEditing(crop)}><Pencil size={14} /> Edit</button><button className="btn btn-sm rounded-full" onClick={() => void toggle(crop)}>{crop.isActive ? "Deactivate" : "Activate"}</button><button className="btn btn-sm rounded-full text-rose-800" onClick={() => setDeleting(crop)}><Trash2 size={14} /> Delete</button></div></article>)}</div>
        </>
      )}
      {editing !== undefined && <CropDialog crop={editing} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); void load(); }} />}
      <ConfirmModal open={Boolean(deleting)} title="Delete this crop?" description={`Delete “${deleting?.name ?? ""}”? If any batch uses this crop, deletion will be blocked and you can deactivate it instead.`} confirmLabel={busy ? "Deleting…" : "Delete crop"} onCancel={() => setDeleting(null)} onConfirm={() => void remove()} />
    </>
  );
}

export function AdminUsers() {
  const { apiFetch } = useAuth();
  const [role, setRole] = useState("all");
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    try {
      const result = await apiFetch<{ users: UserRecord[] }>(`/admin/users${role === "all" ? "" : `?role=${role}`}`);
      setUsers(result.users);
      setError("");
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load users."); }
    finally { setLoading(false); }
  }, [apiFetch, role]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  async function toggleVerification(user: UserRecord) {
    setBusy(user._id);
    try {
      await apiFetch(`/admin/users/${user._id}/verify`, { method: "PATCH", body: JSON.stringify({ isVerified: !user.isVerified }) });
      toast.success(`${user.name} ${user.isVerified ? "unverified" : "verified"}.`);
      await load();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not update verification."); }
    finally { setBusy(""); }
  }
  return (
    <>
      <PageHeading eyebrow="Platform administration" title="Users & operators" description="Review accounts and verify farmer groups before they can manage harvest batches." />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter users by role">{[["all", "All roles"], ["user", "Buyers"], ["operator", "Operators"], ["admin", "Admins"]].map(([value, label]) => <button key={value} className={`btn btn-sm rounded-full ${role === value ? "border-emerald bg-emerald text-white" : "border-border bg-white"}`} onClick={() => setRole(value)}>{label}</button>)}</div>
      {loading ? <LoadingState label="Loading user accounts…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : users.length === 0 ? <EmptyState title="No users found" description="There are no accounts in this filter." /> : (
        <>
          <div className="hidden md:block"><TableShell><thead><tr>{["Account", "Role", "Farm / district", "Joined", "Verification"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
            {users.map((user) => <tr key={user._id}><td><p className="font-bold">{user.name}</p><p className="text-xs text-muted">{user.email}</p></td><td><span className="capitalize">{user.role}</span></td><td>{user.farmName || user.district || "—"}</td><td>{formatDate(user.createdAt)}</td><td>{user.role === "operator" ? <button className={`btn btn-sm rounded-full ${user.isVerified ? "btn-outline border-border" : "bg-emerald text-white"}`} disabled={busy === user._id} onClick={() => void toggleVerification(user)}>{user.isVerified ? "Unverify" : "Verify operator"}</button> : <StatusBadge status={user.role === "admin" ? "delivered" : "open"} />}</td></tr>)}
          </tbody></TableShell></div>
          <div className="grid gap-3 md:hidden">{users.map((user) => <article key={user._id} className="rounded-3xl border border-border bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{user.name}</h2><p className="break-all text-xs text-muted">{user.email}</p></div><span className="badge capitalize">{user.role}</span></div><p className="mt-3 text-sm text-muted">{user.farmName || user.district || "—"} · joined {formatDate(user.createdAt)}</p>{user.role === "operator" && <button className="btn btn-sm mt-4 rounded-full bg-emerald text-white" disabled={busy === user._id} onClick={() => void toggleVerification(user)}>{user.isVerified ? "Unverify operator" : "Verify operator"}</button>}</article>)}</div>
        </>
      )}
    </>
  );
}

export function AdminBatches() {
  const { apiFetch } = useAuth();
  const [filter, setFilter] = useState("all");
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { const result = await apiFetch<{ batches: Batch[] }>(`/admin/batches${filter === "all" ? "" : `?status=${filter}`}`); setBatches(result.batches); setError(""); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load platform batches."); }
    finally { setLoading(false); }
  }, [apiFetch, filter]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  const statuses = ["all", "open", "dispatched", "delivered", "cancelled"];
  return (
    <>
      <PageHeading eyebrow="Platform administration" title="All batches" description="Read-only view of harvest listings across every operator." />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter batches by status">{statuses.map((status) => <button key={status} className={`btn btn-sm rounded-full capitalize ${filter === status ? "border-emerald bg-emerald text-white" : "border-border bg-white"}`} onClick={() => setFilter(status)}>{status === "all" ? "All statuses" : status}</button>)}</div>
      {loading ? <LoadingState label="Loading harvest batches…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : batches.length === 0 ? <EmptyState title="No batches found" description="No harvest batches match this status." /> : (
        <>
          <div className="hidden md:block"><TableShell><thead><tr>{["Batch", "Operator / farm", "District", "Harvest", "Kg available", "Price / kg", "Status"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
            {batches.map((batch) => <tr key={batch._id}><td><p className="font-bold">{batch.title}</p><p className="text-xs text-muted">{batch.cropName} · {batch.category}</p></td><td><p>{batch.operatorName}</p><p className="text-xs text-muted">{batch.farmName}</p></td><td>{batch.district}</td><td>{formatDate(batch.harvestDate)}</td><td>{batch.availableKg} / {batch.totalKg} kg</td><td>{formatBDT(batch.pricePerKg)}</td><td><StatusBadge status={batch.status} /></td></tr>)}
          </tbody></TableShell></div>
          <div className="grid gap-3 md:hidden">{batches.map((batch) => <article key={batch._id} className="rounded-3xl border border-border bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{batch.title}</h2><p className="text-sm text-muted">{batch.cropName} · {batch.district}</p></div><StatusBadge status={batch.status} /></div><p className="mt-3 text-sm">{batch.farmName} · {batch.operatorName}</p><p className="mt-2 text-sm text-muted">{batch.availableKg}/{batch.totalKg} kg available · {formatBDT(batch.pricePerKg)}/kg · {formatDate(batch.harvestDate)}</p></article>)}</div>
        </>
      )}
    </>
  );
}

export function AdminTransactions() {
  const { apiFetch } = useAuth();
  const [filter, setFilter] = useState("all");
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const result = await apiFetch<{ payments: AdminPayment[]; totalValidRevenue: number }>(`/admin/payments${query}`);
      setPayments(result.payments);
      setRevenue(result.totalValidRevenue);
      setError("");
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load transactions."); }
    finally { setLoading(false); }
  }, [apiFetch, filter]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  const filters = ["all", "VALID", "FAILED", "CANCELLED"];
  return (
    <>
      <PageHeading eyebrow="Platform administration" title="Transactions" description="Review payment records across all buyers and operators." />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald/20 bg-emerald-50 p-5">
        <div><p className="text-sm font-semibold text-emerald">Total valid revenue</p><p className="mt-1 font-display text-2xl font-extrabold text-emerald">{loading ? "Loading…" : formatBDT(revenue)}</p></div>
        <span className="badge border-emerald/20 bg-white font-semibold text-emerald">All-time · BDT</span>
      </div>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter transactions by status">{filters.map((status) => <button key={status} className={`btn btn-sm rounded-full ${filter === status ? "border-emerald bg-emerald text-white" : "border-border bg-white"}`} onClick={() => setFilter(status)}>{status === "all" ? "All statuses" : status}</button>)}</div>
      {loading ? <LoadingState label="Loading transactions…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : payments.length === 0 ? <EmptyState title="No transactions found" description="No payment records match this status filter." /> : (
        <>
          <div className="hidden lg:block"><TableShell><thead><tr>{["Crop", "Buyer", "Operator", "Transaction", "Amount", "Method", "Status", "Date"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
            {payments.map((payment) => <tr key={payment._id}><td className="font-semibold">{payment.cropName}</td><td className="max-w-48 truncate">{payment.buyerEmail}</td><td className="max-w-48 truncate">{payment.operatorEmail}</td><td className="font-mono text-xs">{payment.tranId}</td><td className="font-bold">{formatBDT(payment.amount)}</td><td>{payment.cardType || "SSLCommerz"}</td><td><StatusBadge status={payment.status} /></td><td>{formatDate(payment.createdAt)}</td></tr>)}
            {payments.length === 0 && <EmptyTableRow columns={8} message="No matching transactions." />}
          </tbody></TableShell></div>
          <div className="grid gap-3 lg:hidden">{payments.map((payment) => <article key={payment._id} className="rounded-3xl border border-border bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{payment.cropName}</h2><p className="mt-1 text-xs text-muted">{formatDate(payment.createdAt)}</p></div><StatusBadge status={payment.status} /></div><p className="mt-3 text-lg font-extrabold">{formatBDT(payment.amount)}</p><p className="mt-1 break-all font-mono text-xs text-muted">{payment.tranId}</p><p className="mt-3 break-all text-xs text-muted">Buyer: {payment.buyerEmail}</p><p className="break-all text-xs text-muted">Operator: {payment.operatorEmail}</p></article>)}</div>
        </>
      )}
    </>
  );
}
