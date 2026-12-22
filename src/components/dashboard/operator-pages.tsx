"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Banknote, Boxes, CircleAlert, ClipboardList, PackagePlus, Pencil, Scale, Send, Sprout, Trash2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { districts } from "@/lib/districts";
import type { Batch } from "@/lib/types";
import {
  ErrorState, formatBDT, formatDate, FormField, inputClass,
  LoadingState, PageHeading, selectClass, StatCard, StatGrid, TableShell,
  tableHeadClass, textareaClass,
} from "@/components/dashboard/shared";

type CropRecord = { _id: string; name: string; category: string; isActive: boolean };
type OperatorBatch = Batch & { soldKg: number; confirmedOrderCount: number };
type BatchForm = {
  cropId: string; title: string; description: string; image: string; district: string;
  harvestDate: string; totalKg: string; pricePerKg: string; minOrderKg: string; deliveryCharge: string;
};
const emptyBatchForm: BatchForm = {
  cropId: "", title: "", description: "", image: "", district: "", harvestDate: "",
  totalKg: "", pricePerKg: "", minOrderKg: "", deliveryCharge: "0",
};

function VerificationBanner({ verified }: { verified: boolean }) {
  if (verified) return null;
  return (
    <div role="status" className="mb-6 flex items-start gap-3 rounded-3xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
      <CircleAlert className="mt-0.5 shrink-0" size={21} aria-hidden="true" />
      <div><p className="font-bold">Your operator account is awaiting verification</p><p className="mt-1 text-sm leading-6">You can review your dashboard, but creating or editing harvest batches is disabled until an admin verifies your account.</p></div>
    </div>
  );
}

export function OperatorOverview() {
  const { user, apiFetch } = useAuth();
  const [stats, setStats] = useState<{ totalBatches: number; openBatches: number; totalKgSold: number; totalRevenue: number } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { setStats(await apiFetch("/operator/stats")); setError(""); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load operator analytics."); }
    finally { setLoading(false); }
  }, [apiFetch]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  const verified = user?.isVerified === true;

  return (
    <>
      <PageHeading eyebrow="Farm workspace" title={`Welcome, ${user?.name.split(" ")[0] ?? "operator"}`} description="Manage your harvest listings and track fulfilment with buyers." action={<Link href="/dashboard/operator/add-batch" className="btn rounded-full bg-emerald text-white hover:bg-emerald-dark"><PackagePlus size={17} /> Add a batch</Link>} />
      <VerificationBanner verified={verified} />
      {loading ? <LoadingState label="Loading farm analytics…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : stats && <StatGrid>
        <StatCard label="Total Batches" value={stats.totalBatches} icon={<Boxes size={21} />} />
        <StatCard label="Open Batches" value={stats.openBatches} icon={<Sprout size={21} />} />
        <StatCard label="Total Kg Sold" value={`${stats.totalKgSold.toLocaleString()} kg`} icon={<Scale size={21} />} />
        <StatCard label="Total Revenue (BDT)" value={formatBDT(stats.totalRevenue)} icon={<Banknote size={21} />} />
      </StatGrid>}
      <section className="rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-emerald">Your farm profile</p>
        <h2 className="mt-2 text-2xl font-extrabold">{user?.farmName || "Add your farm name"}</h2>
        <p className="mt-2 text-sm text-muted">{user?.name} · {user?.email}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="btn btn-outline rounded-full border-border" href="/dashboard/operator/my-batches">Manage batches <ArrowRight size={16} /></Link>
          <Link className="btn btn-ghost rounded-full" href="/dashboard/profile">Update profile</Link>
        </div>
      </section>
    </>
  );
}

export function OperatorAddBatch() {
  const { user, apiFetch } = useAuth();
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [cropsError, setCropsError] = useState("");
  const [form, setForm] = useState<BatchForm>(emptyBatchForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadCrops = useCallback(async () => {
    try {
      const result = await apiFetch<{ crops: CropRecord[] }>("/crops?activeOnly=true");
      setCrops(result.crops);
      setCropsError("");
    } catch (issue) {
      setCropsError(issue instanceof Error ? issue.message : "Could not load active crops.");
    } finally { setLoading(false); }
  }, [apiFetch]);
  useEffect(() => { void Promise.resolve().then(loadCrops); }, [loadCrops]);

  const update = (key: keyof BatchForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = {
      cropId: form.cropId,
      title: form.title.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      district: form.district,
      harvestDate: form.harvestDate,
      totalKg: Number(form.totalKg),
      pricePerKg: Number(form.pricePerKg),
      minOrderKg: Number(form.minOrderKg),
      deliveryCharge: Number(form.deliveryCharge),
    };
    if (!Number.isInteger(body.totalKg) || !Number.isInteger(body.minOrderKg) || body.totalKg < 1 || body.minOrderKg < 1 || body.pricePerKg <= 0 || body.deliveryCharge < 0 || body.minOrderKg > body.totalKg) {
      toast.error("Enter positive whole kg values, a positive price, and a minimum order no larger than the total.");
      return;
    }
    if (new Date(body.harvestDate) <= new Date()) {
      toast.error("Choose a harvest date in the future.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/batches", { method: "POST", body: JSON.stringify(body) });
      toast.success("Harvest batch created.");
      setForm(emptyBatchForm);
    } catch (issue) {
      toast.error(issue instanceof Error ? issue.message : "Could not create the batch.");
    } finally { setSaving(false); }
  }

  const verified = user?.isVerified === true;
  return (
    <>
      <PageHeading eyebrow="Farm workspace" title="Add a harvest batch" description="Share a clear, accurate listing so buyers can plan their pre-orders." />
      <VerificationBanner verified={verified} />
      {!verified ? <div className="rounded-3xl border border-border bg-white p-8 text-center text-muted">Batch creation will be available after your operator account is verified.</div> : (
        <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
            <h2 className="mb-5 text-xl font-extrabold">Harvest details</h2>
            {cropsError ? <ErrorState message={cropsError} onRetry={() => void loadCrops()} /> : loading ? <LoadingState label="Loading active crops…" /> : (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Active crop"><select className={selectClass} value={form.cropId} required onChange={(event) => update("cropId", event.target.value)}><option value="">Choose a crop</option>{crops.map((crop) => <option key={crop._id} value={crop._id}>{crop.name} · {crop.category}</option>)}</select></FormField>
                <FormField label="Batch title"><input className={inputClass} value={form.title} maxLength={100} required onChange={(event) => update("title", event.target.value)} placeholder="e.g. Himsagar mango harvest" /></FormField>
                <FormField label="Description" className="sm:col-span-2"><textarea className={textareaClass} value={form.description} maxLength={2000} required onChange={(event) => update("description", event.target.value)} placeholder="Describe the harvest, growing practices and packing…" /></FormField>
                <FormField label="Harvest image URL"><input className={inputClass} type="url" value={form.image} required onChange={(event) => update("image", event.target.value)} placeholder="https://…" /></FormField>
                <FormField label="District"><select className={selectClass} value={form.district} required onChange={(event) => update("district", event.target.value)}><option value="">Choose a district</option>{districts.map((district) => <option key={district}>{district}</option>)}</select></FormField>
                <FormField label="Harvest date"><input className={inputClass} type="date" value={form.harvestDate} required onChange={(event) => update("harvestDate", event.target.value)} /></FormField>
              </div>
            )}
            <h2 className="mb-5 mt-8 text-xl font-extrabold">Quantity & pricing</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Total harvest (kg)"><input className={inputClass} type="number" min="1" step="1" value={form.totalKg} required onChange={(event) => update("totalKg", event.target.value)} /></FormField>
              <FormField label="Price per kg (BDT)"><input className={inputClass} type="number" min="0.01" step="0.01" value={form.pricePerKg} required onChange={(event) => update("pricePerKg", event.target.value)} /></FormField>
              <FormField label="Minimum order (kg)"><input className={inputClass} type="number" min="1" step="1" value={form.minOrderKg} required onChange={(event) => update("minOrderKg", event.target.value)} /></FormField>
              <FormField label="Flat delivery charge (BDT)"><input className={inputClass} type="number" min="0" step="0.01" value={form.deliveryCharge} required onChange={(event) => update("deliveryCharge", event.target.value)} /></FormField>
            </div>
            <button type="submit" disabled={saving || loading || Boolean(cropsError) || crops.length === 0} className="btn mt-7 w-full rounded-full bg-emerald text-white hover:bg-emerald-dark sm:w-auto">{saving ? "Creating…" : "Publish harvest batch"}</button>
          </section>
          <aside className="h-fit rounded-3xl border border-border bg-emerald-50/70 p-6">
            <h2 className="text-lg font-extrabold">Operator information</h2>
            <p className="mt-1 text-sm text-muted">This comes from your verified account.</p>
            <dl className="mt-5 space-y-4 text-sm">
              <div><dt className="text-muted">Farm / group</dt><dd className="mt-1 font-bold">{user?.farmName || "Not set"}</dd></div>
              <div><dt className="text-muted">Operator</dt><dd className="mt-1 font-bold">{user?.name}</dd></div>
              <div><dt className="text-muted">Email</dt><dd className="mt-1 break-all font-bold">{user?.email}</dd></div>
            </dl>
            <p className="mt-6 border-t border-emerald-900/10 pt-4 text-xs leading-5 text-muted">Available quantity is initialized from your total harvest. Payment-confirmed orders are deducted securely by the server.</p>
          </aside>
        </form>
      )}
    </>
  );
}

function EditBatchDialog({ batch, crops, onClose, onSaved }: { batch: OperatorBatch; crops: CropRecord[]; onClose: () => void; onSaved: () => void }) {
  const { apiFetch } = useAuth();
  const [form, setForm] = useState<BatchForm>({
    cropId: batch.cropId,
    title: batch.title,
    description: batch.description,
    image: batch.image,
    district: batch.district,
    harvestDate: batch.harvestDate.slice(0, 10),
    totalKg: String(batch.totalKg),
    pricePerKg: String(batch.pricePerKg),
    minOrderKg: String(batch.minOrderKg),
    deliveryCharge: String(batch.deliveryCharge),
  });
  const [saving, setSaving] = useState(false);
  const update = (key: keyof BatchForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const totalKg = Number(form.totalKg);
    const minOrderKg = Number(form.minOrderKg);
    const pricePerKg = Number(form.pricePerKg);
    const deliveryCharge = Number(form.deliveryCharge);
    if (!Number.isInteger(totalKg) || totalKg < batch.soldKg || !Number.isInteger(minOrderKg) || minOrderKg < 1 || minOrderKg > totalKg || pricePerKg <= 0 || deliveryCharge < 0) {
      toast.error(`Total kg must be a whole number and cannot be less than the ${batch.soldKg} kg already sold.`);
      return;
    }
    if (new Date(form.harvestDate) <= new Date()) { toast.error("Harvest date must be in the future."); return; }
    setSaving(true);
    try {
      await apiFetch(`/batches/${batch._id}`, { method: "PATCH", body: JSON.stringify({
        cropId: form.cropId, title: form.title.trim(), description: form.description.trim(), image: form.image.trim(),
        district: form.district, harvestDate: form.harvestDate, totalKg, pricePerKg, minOrderKg, deliveryCharge,
      }) });
      toast.success("Batch updated.");
      onSaved();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not update the batch."); }
    finally { setSaving(false); }
  }
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-slate-950/55 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="edit-batch-title" className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="edit-batch-title" className="text-2xl font-extrabold">Edit harvest batch</h2><p className="mt-1 text-sm text-muted">{batch.soldKg} kg sold · total cannot go below this amount</p></div><button className="btn btn-ghost btn-sm rounded-full" onClick={onClose}>Close</button></div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <FormField label="Active crop"><select className={selectClass} value={form.cropId} required onChange={(event) => update("cropId", event.target.value)}>{crops.filter((crop) => crop.isActive).map((crop) => <option key={crop._id} value={crop._id}>{crop.name}</option>)}</select></FormField>
          <FormField label="Batch title"><input className={inputClass} value={form.title} required onChange={(event) => update("title", event.target.value)} /></FormField>
          <FormField label="Description" className="sm:col-span-2"><textarea className={textareaClass} value={form.description} required onChange={(event) => update("description", event.target.value)} /></FormField>
          <FormField label="Image URL"><input className={inputClass} type="url" value={form.image} required onChange={(event) => update("image", event.target.value)} /></FormField>
          <FormField label="District"><select className={selectClass} value={form.district} required onChange={(event) => update("district", event.target.value)}>{districts.map((district) => <option key={district}>{district}</option>)}</select></FormField>
          <FormField label="Harvest date"><input className={inputClass} type="date" min={new Date().toISOString().slice(0, 10)} value={form.harvestDate} required onChange={(event) => update("harvestDate", event.target.value)} /></FormField>
          <FormField label="Total kg"><input className={inputClass} type="number" min={batch.soldKg} step="1" value={form.totalKg} required onChange={(event) => update("totalKg", event.target.value)} /></FormField>
          <FormField label="Price per kg (BDT)"><input className={inputClass} type="number" min="0.01" step="0.01" value={form.pricePerKg} required onChange={(event) => update("pricePerKg", event.target.value)} /></FormField>
          <FormField label="Minimum order (kg)"><input className={inputClass} type="number" min="1" step="1" value={form.minOrderKg} required onChange={(event) => update("minOrderKg", event.target.value)} /></FormField>
          <FormField label="Delivery charge (BDT)"><input className={inputClass} type="number" min="0" step="0.01" value={form.deliveryCharge} required onChange={(event) => update("deliveryCharge", event.target.value)} /></FormField>
          <div className="flex justify-end gap-3 pt-2 sm:col-span-2"><button type="button" className="btn rounded-full" onClick={onClose}>Cancel</button><button type="submit" disabled={saving} className="btn rounded-full bg-emerald text-white">{saving ? "Saving…" : "Save changes"}</button></div>
        </form>
      </section>
    </div>
  );
}

export function OperatorBatches() {
  const { user, apiFetch } = useAuth();
  const [batches, setBatches] = useState<OperatorBatch[]>([]);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<OperatorBatch | null>(null);
  const [pendingDelete, setPendingDelete] = useState<OperatorBatch | null>(null);
  const [pendingCancel, setPendingCancel] = useState<OperatorBatch | null>(null);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const [batchResult, cropResult] = await Promise.all([
        apiFetch<{ batches: OperatorBatch[] }>("/batches/my"),
        apiFetch<{ crops: CropRecord[] }>("/crops?activeOnly=true"),
      ]);
      setBatches(batchResult.batches);
      setCrops(cropResult.crops);
      setError("");
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load your batches."); }
    finally { setLoading(false); }
  }, [apiFetch]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function changeStatus(batch: OperatorBatch, status: "dispatched" | "delivered" | "cancelled") {
    setBusyId(batch._id);
    try {
      await apiFetch(`/batches/${batch._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(status === "cancelled" ? "Batch cancelled. Eligible paid orders are marked refund pending." : `Batch marked ${status}.`);
      setPendingCancel(null);
      await load();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not update batch status."); }
    finally { setBusyId(""); }
  }
  async function removeBatch() {
    if (!pendingDelete) return;
    setBusyId(pendingDelete._id);
    try {
      await apiFetch(`/batches/${pendingDelete._id}`, { method: "DELETE" });
      toast.success("Batch deleted.");
      setPendingDelete(null);
      await load();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not delete the batch."); }
    finally { setBusyId(""); }
  }

  return (
    <>
      <PageHeading eyebrow="Farm workspace" title="My batches" description="Edit open listings, update fulfilment, and see the buyers who ordered each harvest." action={<Link href="/dashboard/operator/add-batch" className="btn rounded-full bg-emerald text-white"><PackagePlus size={17} /> Add batch</Link>} />
      <VerificationBanner verified={user?.isVerified === true} />
      {loading ? <LoadingState label="Loading your batches…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : batches.length === 0 ? <EmptyState title="No batches yet" description="Create your first harvest listing to make it available for pre-orders." action={<Link href="/dashboard/operator/add-batch" className="btn rounded-full bg-emerald text-white">Add a batch</Link>} /> : (
        <>
          <div className="hidden lg:block"><TableShell><thead><tr>{["Batch", "Harvest", "Kg sold", "Available", "Price / kg", "Status", "Actions"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
            {batches.map((batch) => <tr key={batch._id}>
              <td><p className="font-bold">{batch.title}</p><p className="text-xs text-muted">{batch.cropName} · {batch.district}</p></td><td>{formatDate(batch.harvestDate)}</td><td>{batch.soldKg} kg</td><td>{batch.availableKg} kg</td><td>{formatBDT(batch.pricePerKg)}</td><td><StatusBadge status={batch.status} /></td>
              <td><div className="flex max-w-[330px] flex-wrap gap-1.5">
                {batch.status === "open" && <button className="btn btn-xs rounded-full" disabled={user?.isVerified !== true || Boolean(busyId)} onClick={() => setEditing(batch)} aria-label={`Edit ${batch.title}`}><Pencil size={13} /> Edit</button>}
                <button className="btn btn-xs rounded-full" disabled={batch.confirmedOrderCount > 0 || Boolean(busyId)} onClick={() => setPendingDelete(batch)} aria-label={`Delete ${batch.title}`} title={batch.confirmedOrderCount > 0 ? "Cannot delete while confirmed orders exist" : "Delete batch"}><Trash2 size={13} /> Delete</button>
                {batch.status === "open" && <button className="btn btn-xs rounded-full border-sky-200 bg-sky-50 text-sky-900" disabled={Boolean(busyId)} onClick={() => void changeStatus(batch, "dispatched")}><Send size={13} /> Dispatch</button>}
                {batch.status === "dispatched" && <button className="btn btn-xs rounded-full border-teal-200 bg-teal-50 text-teal-900" disabled={Boolean(busyId)} onClick={() => void changeStatus(batch, "delivered")}>Mark delivered</button>}
                {batch.status === "open" && <button className="btn btn-xs rounded-full border-rose-200 bg-rose-50 text-rose-900" disabled={Boolean(busyId)} onClick={() => setPendingCancel(batch)}>Cancel</button>}
                <Link className="btn btn-xs rounded-full border-border" href={`/dashboard/operator/my-batches/${batch._id}`}>View orders</Link>
              </div></td>
            </tr>)}
          </tbody></TableShell></div>
          <div className="grid gap-4 lg:hidden">{batches.map((batch) => <article key={batch._id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4"><div><h2 className="font-bold">{batch.title}</h2><p className="mt-1 text-sm text-muted">{batch.cropName} · {batch.district}</p></div><StatusBadge status={batch.status} /></div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm"><p><span className="text-muted">Harvest</span><br /><strong>{formatDate(batch.harvestDate)}</strong></p><p><span className="text-muted">Kg sold</span><br /><strong>{batch.soldKg} / {batch.totalKg} kg</strong></p><p><span className="text-muted">Available</span><br /><strong>{batch.availableKg} kg</strong></p><p><span className="text-muted">Price</span><br /><strong>{formatBDT(batch.pricePerKg)}/kg</strong></p></div>
            <div className="mt-4 flex flex-wrap gap-2">
              {batch.status === "open" && <button className="btn btn-sm rounded-full" disabled={user?.isVerified !== true} onClick={() => setEditing(batch)}><Pencil size={14} /> Edit</button>}
              <button className="btn btn-sm rounded-full" disabled={batch.confirmedOrderCount > 0} onClick={() => setPendingDelete(batch)}><Trash2 size={14} /> Delete</button>
              {batch.status === "open" && <button className="btn btn-sm rounded-full" onClick={() => void changeStatus(batch, "dispatched")}><Send size={14} /> Dispatch</button>}
              {batch.status === "dispatched" && <button className="btn btn-sm rounded-full" onClick={() => void changeStatus(batch, "delivered")}>Mark delivered</button>}
              {batch.status === "open" && <button className="btn btn-sm rounded-full text-rose-800" onClick={() => setPendingCancel(batch)}>Cancel</button>}
              <Link className="btn btn-sm rounded-full border-emerald text-emerald" href={`/dashboard/operator/my-batches/${batch._id}`}><ClipboardList size={14} /> View orders</Link>
            </div>
            {batch.confirmedOrderCount > 0 && <p className="mt-3 text-xs text-muted">{batch.confirmedOrderCount} confirmed order(s) — delete unavailable.</p>}
          </article>)}</div>
        </>
      )}
      {editing && <EditBatchDialog batch={editing} crops={crops} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void load(); }} />}
      <ConfirmModal open={Boolean(pendingDelete)} title="Delete this batch?" description={`“${pendingDelete?.title ?? ""}” will be permanently removed. Batches with confirmed orders cannot be deleted.`} confirmLabel={busyId ? "Deleting…" : "Delete batch"} onCancel={() => setPendingDelete(null)} onConfirm={() => void removeBatch()} />
      <ConfirmModal open={Boolean(pendingCancel)} title="Cancel this batch?" description={`Cancelling “${pendingCancel?.title ?? ""}” will cancel confirmed buyer orders and mark paid orders as refund pending. Continue only if this harvest cannot be fulfilled.`} confirmLabel={busyId ? "Cancelling…" : "Cancel batch"} onCancel={() => setPendingCancel(null)} onConfirm={() => pendingCancel && void changeStatus(pendingCancel, "cancelled")} />
    </>
  );
}

type BatchOrder = {
  _id: string; buyerName: string; buyerEmail: string; buyerPhone: string; deliveryAddress: string;
  deliveryDistrict: string; quantityKg: number; totalAmount: number; status: string;
  paymentStatus: string; createdAt: string;
};

export function OperatorBatchOrders() {
  const { apiFetch } = useAuth();
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<{ orders: BatchOrder[]; summary: { totalOrders: number; totalKgSold: number; availableKg: number; totalRevenue: number } } | null>(null);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const [orders, batchResult] = await Promise.all([
        apiFetch<{ orders: BatchOrder[]; summary: { totalOrders: number; totalKgSold: number; availableKg: number; totalRevenue: number } }>(`/batches/${encodeURIComponent(params.id)}/orders`),
        apiFetch<{ batch: Batch }>(`/batches/${encodeURIComponent(params.id)}`),
      ]);
      setData(orders);
      setBatch(batchResult.batch);
      setError("");
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load this batch’s orders."); }
    finally { setLoading(false); }
  }, [apiFetch, params.id]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  if (loading) return <LoadingState label="Loading batch orders…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data || !batch) return <EmptyState title="Batch not found" description="This batch could not be loaded." />;
  return (
    <>
      <PageHeading eyebrow="Buyer list" title={batch.title} description={`${batch.cropName} · ${batch.district} · harvest ${formatDate(batch.harvestDate)}`} action={<Link href="/dashboard/operator/my-batches" className="btn btn-outline rounded-full border-border">Back to batches</Link>} />
      <StatGrid>
        <StatCard label="Total Orders" value={data.summary.totalOrders} icon={<ClipboardList size={21} />} />
        <StatCard label="Total Kg Sold" value={`${data.summary.totalKgSold.toLocaleString()} kg`} icon={<Scale size={21} />} />
        <StatCard label="Kg Available" value={`${data.summary.availableKg.toLocaleString()} kg`} icon={<Boxes size={21} />} />
        <StatCard label="Total Revenue" value={formatBDT(data.summary.totalRevenue)} icon={<Banknote size={21} />} />
      </StatGrid>
      {data.orders.length === 0 ? <EmptyState title="No buyer orders yet" description="Orders for this harvest will appear here." /> : (
        <>
          <div className="hidden lg:block"><TableShell><thead><tr>{["Buyer", "Phone", "Delivery", "Quantity", "Total", "Order status", "Payment", "Ordered"].map((item) => <th key={item} className={tableHeadClass}>{item}</th>)}</tr></thead><tbody>
            {data.orders.map((order) => <tr key={order._id}><td><p className="font-bold">{order.buyerName}</p><p className="text-xs text-muted">{order.buyerEmail}</p></td><td>{order.buyerPhone}</td><td>{order.deliveryAddress}, {order.deliveryDistrict}</td><td>{order.quantityKg} kg</td><td>{formatBDT(order.totalAmount)}</td><td><StatusBadge status={order.status} /></td><td><StatusBadge status={order.paymentStatus} /></td><td>{formatDate(order.createdAt)}</td></tr>)}
          </tbody></TableShell></div>
          <div className="grid gap-3 lg:hidden">{data.orders.map((order) => <article key={order._id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{order.buyerName}</h2><p className="break-all text-xs text-muted">{order.buyerEmail}</p></div><StatusBadge status={order.status} /></div>
            <p className="mt-3 text-sm">{order.buyerPhone}</p><p className="text-sm text-muted">{order.deliveryAddress}, {order.deliveryDistrict}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{order.quantityKg} kg · {formatBDT(order.totalAmount)}</p><StatusBadge status={order.paymentStatus} /></div>
          </article>)}</div>
        </>
      )}
    </>
  );
}
