"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Leaf, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { authClient } from "@/lib/auth-client";
import { districts } from "@/lib/districts";

type AuthFormProps = { mode: "login" | "register" };

const fieldClass = "flex flex-col gap-1.5 w-full";
const inputClass = "w-full rounded-xl border border-border bg-white px-3.5 py-3 text-slate-900 transition focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/15";
const selectClass = "w-full rounded-xl border border-border bg-white px-3.5 py-3 text-slate-900 transition focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/15";

function safeRedirect(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, sessionError, refreshAuth } = useAuth();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "operator">("user");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [farmName, setFarmName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  const passwordRules = useMemo(() => ({
    length: password.length >= 6,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
  }), [password]);
  const passwordValid = passwordRules.length && passwordRules.upper && passwordRules.lower;
  const redirect = safeRedirect(searchParams.get("redirect"));

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(redirect ?? `/dashboard/${user.role}`);
    }
  }, [isLoading, user, router, redirect]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError("");
    if (isRegister && !passwordValid) return;
    if (isRegister && role === "operator" && !farmName.trim()) return;
    setSubmitting(true);
    try {
      if (isRegister) {
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          phone: phone.trim(),
          district,
          farmName: role === "operator" ? farmName.trim() : "",
          callbackURL: redirect ?? `/dashboard/${role}`,
        });
        if (result.error) throw new Error(result.error.message ?? "Registration failed");
        const nextUser = await refreshAuth();
        toast.success(role === "operator" ? "Account created. Your farm profile is ready for review." : "Welcome to KrishiHaat!");
        router.replace(redirect ?? `/dashboard/${nextUser?.role ?? role}`);
      } else {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: redirect ?? undefined,
        });
        if (result.error) throw new Error(result.error.message ?? "Could not sign in");
        const nextUser = await refreshAuth();
        toast.success("Welcome back.");
        router.replace(redirect ?? `/dashboard/${nextUser?.role ?? "user"}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function signInWithGoogle() {
    setSubmitting(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirect ?? "/dashboard/user",
      });
      if (result.error) throw new Error(result.error.message ?? "Google sign-in failed");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Google sign-in could not be started.";
      setFormError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  if (isLoading || user) {
    return <div className="mx-auto mt-16 h-64 w-full max-w-md animate-pulse rounded-3xl bg-emerald-50" aria-label="Checking account" />;
  }

  return (
    <div className="container-page grid min-h-[70vh] items-center gap-12 py-12 lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="hidden rounded-[2rem] bg-[#143e2b] p-10 text-white lg:block">
        <div className="grid size-14 place-items-center rounded-2xl bg-white/10 text-amber-200"><Leaf size={28} /></div>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.16em] text-amber-200">{isRegister ? "Grow with us" : "Good to have you back"}</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight">{isRegister ? "A better connection starts at the source." : "Your next fresh harvest is waiting."}</h1>
        <p className="mt-5 leading-7 text-white/75">{isRegister ? "Join a community bringing Bangladesh's harvests directly to the homes that love them." : "Sign in to manage your pre-orders, discover what's in season, and stay connected to your farmers."}</p>
      </aside>
      <section className="mx-auto w-full max-w-xl rounded-2xl border border-border bg-white p-6 shadow-md sm:p-9">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald">{isRegister ? "Create an account" : "Welcome back"}</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold">{isRegister ? "Join KrishiHaat" : "Sign in to KrishiHaat"}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{isRegister ? "Create a buyer or farmer-group account to get started." : "Use your email and password to continue."}</p>
        {sessionError && <p role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">We couldn’t confirm an existing sign-in: {sessionError} You can still try to continue below.</p>}

        {!isRegister && (
          <>
            <button type="button" disabled={submitting} onClick={signInWithGoogle} className="btn mt-7 min-h-12 w-full rounded-xl border-border bg-white text-slate shadow-sm hover:border-slate-300 hover:bg-slate-50"><GoogleMark />Continue with Google</button>
            <div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-border" />OR CONTINUE WITH EMAIL<span className="h-px flex-1 bg-border" /></div>
          </>
        )}
        <form onSubmit={submit} className={isRegister ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "flex flex-col gap-4"}>
          {isRegister && <div className={fieldClass}>
            <label htmlFor="auth-name" className="font-semibold">Full name</label>
            <input id="auth-name" className={inputClass} required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>}
          <div className={fieldClass}>
            <label htmlFor="auth-email" className="font-semibold">Email address</label>
            <input id="auth-email" className={inputClass} type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className={isRegister ? `${fieldClass} col-span-full` : fieldClass}>
            <label htmlFor="auth-password" className="flex items-center gap-2 font-semibold">Password {!isRegister && <LockKeyhole size={14} className="text-muted" />}</label>
            <input id="auth-password" className={inputClass} type="password" required autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          {isRegister && <div className="col-span-full rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate">Password must have:</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {[
                ["At least 6 characters", passwordRules.length],
                ["One uppercase letter", passwordRules.upper],
                ["One lowercase letter", passwordRules.lower],
              ].map(([label, valid]) => <span key={String(label)} className={`rounded-full border px-2.5 py-1 ${valid ? "border-emerald/25 bg-emerald-soft font-semibold text-emerald-dark" : "border-border bg-white text-muted"}`}>{valid ? "✓" : "○"} {label}</span>)}
            </div>
            {submitted && !passwordValid && <p className="mt-2 text-xs font-semibold text-rose-800">Please meet all password requirements.</p>}
          </div>}
          {isRegister && <>
            <div className={`${fieldClass} col-span-full`}>
              <label htmlFor="auth-phone" className="font-semibold">Phone number</label>
              <input id="auth-phone" className={inputClass} type="tel" required minLength={5} maxLength={30} autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
            </div>
            <div className={fieldClass}>
              <label htmlFor="auth-district" className="font-semibold">District</label>
              <select id="auth-district" className={selectClass} required value={district} onChange={(event) => setDistrict(event.target.value)}><option value="">Choose your district</option>{districts.map((item) => <option key={item}>{item}</option>)}</select>
            </div>
            <div className={fieldClass}>
              <label htmlFor="auth-role" className="font-semibold">Account type</label>
              <select id="auth-role" className={selectClass} value={role} onChange={(event) => setRole(event.target.value === "operator" ? "operator" : "user")}><option value="user">User (Buyer)</option><option value="operator">Operator (Farmer group)</option></select>
            </div>
            {role === "operator" && <div className={`${fieldClass} col-span-full`}>
              <label htmlFor="auth-farm-name" className="font-semibold">Farm / group name</label>
              <input id="auth-farm-name" className={inputClass} required value={farmName} onChange={(event) => setFarmName(event.target.value)} />
              {submitted && !farmName.trim() && <span className="text-xs text-rose-800">Farm or group name is required for operators.</span>}
            </div>}
          </>}
          {formError && <p role="alert" className={`${isRegister ? "col-span-full" : ""} rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-900`}>{formError}</p>}
          <button type="submit" disabled={submitting} className={`btn min-h-12 w-full rounded-xl border-0 bg-emerald text-white hover:bg-emerald-dark ${isRegister ? "col-span-full" : ""}`}>{submitting ? <span className="loading loading-spinner" /> : isRegister ? "Create account" : "Sign in"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">{isRegister ? "Already have an account?" : "New to KrishiHaat?"}{" "}<Link href={isRegister ? "/login" : "/register"} className="font-bold text-emerald hover:underline">{isRegister ? "Sign in" : "Create an account"}</Link></p>
      </section>
    </div>
  );
}

function GoogleMark() {
  return <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.47-4.71 7.16l7.56 5.87c4.42-4.08 6.99-10.08 6.99-17.5Z" /><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.99 23.99 0 0 0 0 21.56l7.98-6.19Z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.56-5.87c-2.1 1.41-4.78 2.25-8.34 2.25-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" /></svg>;
}
