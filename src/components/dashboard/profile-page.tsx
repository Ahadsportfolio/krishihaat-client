"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CheckCircle2, CircleUserRound, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { districts } from "@/lib/districts";
import type { AppUser } from "@/lib/types";
import { FormField, inputClass, PageHeading, selectClass, textareaClass } from "@/components/dashboard/shared";

type ProfileForm = { name: string; image: string; phone: string; district: string; address: string; farmName: string };

export function ProfilePage() {
  const { user, apiFetch, updateUser } = useAuth();
  const [form, setForm] = useState<ProfileForm>({
    name: user?.name ?? "",
    image: user?.image ?? "",
    phone: user?.phone ?? "",
    district: user?.district ?? "",
    address: user?.address ?? "",
    farmName: user?.farmName ?? "",
  });
  const [saving, setSaving] = useState(false);

  function update(key: keyof ProfileForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const { user: savedUser } = await apiFetch<{ user: AppUser }>("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name.trim(),
          image: form.image.trim(),
          phone: form.phone.trim(),
          district: form.district,
          address: form.address.trim(),
          ...(user?.role === "operator" ? { farmName: form.farmName.trim() } : {}),
        }),
      });
      updateUser(savedUser);
      toast.success("Profile updated. Your dashboard and navigation are up to date.");
    } catch (issue) {
      toast.error(issue instanceof Error ? issue.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeading eyebrow="Account settings" title="Your profile" description="Keep your contact and delivery details up to date. Changes appear immediately across KrishiHaat." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <form onSubmit={submit} className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-4">
            <span className="grid size-16 overflow-hidden place-items-center rounded-full bg-emerald-soft text-emerald">
              {form.image ? <span className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${form.image.replace(/["\\]/g, "")}")` }} /> : <CircleUserRound size={30} />}
            </span>
            <div><h2 className="font-display text-xl font-extrabold">Personal details</h2><p className="text-sm text-muted">Contact and delivery information</p></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name"><input className={inputClass} value={form.name} required maxLength={100} onChange={(event) => update("name", event.target.value)} /></FormField>
            <FormField label="Profile photo URL"><input className={inputClass} type="url" value={form.image} onChange={(event) => update("image", event.target.value)} placeholder="https://…" /></FormField>
            <FormField label="Phone"><input className={inputClass} type="tel" value={form.phone} maxLength={30} onChange={(event) => update("phone", event.target.value)} /></FormField>
            <FormField label="District"><select className={selectClass} value={form.district} onChange={(event) => update("district", event.target.value)}><option value="">Choose your district</option>{districts.map((district) => <option key={district}>{district}</option>)}</select></FormField>
            {user?.role === "operator" && <FormField label="Farm / group name" className="sm:col-span-2"><input className={inputClass} value={form.farmName} maxLength={120} required onChange={(event) => update("farmName", event.target.value)} /></FormField>}
            <FormField label="Address" className="sm:col-span-2"><textarea className={textareaClass} value={form.address} maxLength={300} onChange={(event) => update("address", event.target.value)} /></FormField>
          </div>
          <button type="submit" disabled={saving} className="btn mt-7 rounded-full bg-emerald px-7 text-white hover:bg-emerald-dark">{saving ? "Saving profile…" : "Save profile"}</button>
        </form>
        <aside className="h-fit rounded-3xl border border-border bg-emerald-50/70 p-6">
          <div className="grid size-11 place-items-center rounded-2xl bg-white text-emerald"><ShieldCheck size={22} /></div>
          <h2 className="mt-4 text-xl font-extrabold">Account identity</h2>
          <p className="mt-1 text-sm leading-6 text-muted">Your email and account role are protected and cannot be changed here.</p>
          <dl className="mt-5 space-y-4 text-sm">
            <div><dt className="text-muted">Email</dt><dd className="mt-1 break-all font-bold">{user?.email}</dd></div>
            <div><dt className="text-muted">Role</dt><dd className="mt-1 inline-flex items-center gap-2 font-bold capitalize"><CheckCircle2 size={15} className="text-emerald" />{user?.role}</dd></div>
            {user?.role === "operator" && <div><dt className="text-muted">Verification</dt><dd className="mt-1 font-bold">{user.isVerified ? "Verified operator" : "Pending verification"}</dd></div>}
          </dl>
        </aside>
      </div>
    </>
  );
}
