"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, BarChart3, Boxes, ChevronLeft, ChevronRight, CircleUserRound,
  ClipboardList, CreditCard, Home, LogOut, Menu, PackagePlus, ShieldCheck,
  ShoppingBag, Sprout, Users, X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Brand } from "@/components/site/brand";
import type { UserRole } from "@/lib/types";

type MenuItem = { label: string; href: string; icon: typeof Home };

const roleMenus: Record<UserRole, MenuItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: BarChart3 },
    { label: "My orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/user/payments", icon: CreditCard },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: BarChart3 },
    { label: "Add batch", href: "/dashboard/operator/add-batch", icon: PackagePlus },
    { label: "My batches", href: "/dashboard/operator/my-batches", icon: Boxes },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: BarChart3 },
    { label: "Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Batches", href: "/dashboard/admin/batches", icon: Boxes },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ClipboardList },
  ],
};

function roleName(role: UserRole) {
  return role === "user" ? "Buyer" : role === "operator" ? "Operator" : "Admin";
}

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user, isLoading, sessionStatus, sessionError, refreshAuth, signOut } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (sessionStatus === "unavailable") return;
    if (!user) {
      const currentPath = `${pathname}${searchParams.size ? `?${searchParams.toString()}` : ""}`;
      router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }
    if (pathname !== "/dashboard/profile" && !pathname.startsWith(`/dashboard/${user.role}`)) {
      router.replace(`/dashboard/${user.role}`);
    }
  }, [isLoading, pathname, router, searchParams, sessionStatus, user]);

  const authorized = user && (
    pathname === "/dashboard/profile" || pathname.startsWith(`/dashboard/${user.role}`)
  );
  const closeDrawer = () => setDrawerOpen(false);
  const handleSignOut = () => {
    void signOut()
      .then(() => router.replace("/login"))
      .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Could not sign out."));
  };

  if (isLoading) {
    return <main className="grid min-h-screen place-items-center p-6"><div className="flex items-center gap-3 text-muted"><span className="loading loading-spinner text-emerald" />Restoring your secure session…</div></main>;
  }
  if (sessionStatus === "unavailable") {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <section className="w-full max-w-lg rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto text-amber" size={34} aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-extrabold">Session could not be restored</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{sessionError ?? "Please check your connection and try again."}</p>
          <button className="btn mt-6 rounded-full bg-emerald text-white" onClick={() => void refreshAuth().catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Session restore failed."))}>Try again</button>
        </section>
      </main>
    );
  }
  if (!user || !authorized) {
    return <main className="grid min-h-screen place-items-center p-6"><div className="loading loading-spinner loading-lg text-emerald" aria-label="Opening your dashboard" /></main>;
  }

  const items = roleMenus[user.role];
  const sideBar = (
    <>
      <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-4">
        {!collapsed && <Brand light />}
        <button className="btn btn-ghost btn-square hidden text-white/80 hover:bg-white/10 hover:text-white lg:inline-flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={19} /> : <ChevronLeft size={19} />}
        </button>
        <button className="btn btn-ghost btn-square text-white/80 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close navigation" onClick={closeDrawer}><X size={20} /></button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Dashboard navigation">
        {items.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== `/dashboard/${user.role}` && pathname.startsWith(`${href}/`));
          return (
            <Link key={href} href={href} onClick={closeDrawer} title={collapsed ? label : undefined} aria-current={active ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${active ? "bg-emerald-100 text-emerald-950 shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"} ${collapsed ? "justify-center" : ""}`}>
              <Icon size={19} aria-hidden="true" />{!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
        <Link href="/dashboard/profile" onClick={closeDrawer} title={collapsed ? "Profile" : undefined} aria-current={pathname === "/dashboard/profile" ? "page" : undefined}
          className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${pathname === "/dashboard/profile" ? "bg-emerald-100 text-emerald-950 shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"} ${collapsed ? "justify-center" : ""}`}>
          <CircleUserRound size={19} aria-hidden="true" />{!collapsed && <span>Profile</span>}
        </Link>
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link href="/" title={collapsed ? "Back to Home" : undefined} onClick={closeDrawer} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}>
          <ArrowLeft size={18} aria-hidden="true" />{!collapsed && <span>Back to Home</span>}
        </Link>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#0c2918] text-white transition-[width] duration-200 lg:flex ${collapsed ? "w-[76px]" : "w-[270px]"}`}>
        {sideBar}
      </aside>
      {drawerOpen && <button className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden" aria-label="Close navigation drawer" onClick={closeDrawer} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[min(84vw,300px)] flex-col bg-[#0c2918] text-white transition-transform duration-200 lg:hidden ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {sideBar}
      </aside>
      <div className={`min-h-screen transition-[margin] duration-200 ${collapsed ? "lg:ml-[76px]" : "lg:ml-[270px]"}`}>
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-border bg-white/90 px-4 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button className="btn btn-ghost btn-square lg:hidden" aria-label="Open dashboard navigation" onClick={() => setDrawerOpen(true)}><Menu size={21} /></button>
            <div className="hidden sm:block">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">KrishiHaat workspace</p>
              <p className="font-display font-bold">{roleName(user.role)} dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block"><p className="max-w-48 truncate text-sm font-bold">{user.name}</p><p className="text-xs capitalize text-muted">{user.role}</p></div>
            <span className="grid size-11 overflow-hidden place-items-center rounded-full bg-emerald-soft font-bold text-emerald" aria-label={`${user.name} profile photo`}>
              {user.image ? <span className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${user.image.replace(/["\\]/g, "")}")` }} /> : user.name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="badge border-emerald/20 bg-emerald-soft font-bold text-emerald">{roleName(user.role)}</span>
            <button className="btn btn-ghost btn-square sm:hidden" aria-label="Sign out" onClick={handleSignOut}><LogOut size={18} /></button>
            <button className="btn btn-ghost btn-sm hidden rounded-full sm:inline-flex" onClick={handleSignOut}>Sign out</button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">{children}</main>
        <Link href="/" className="fixed bottom-5 right-5 z-20 hidden items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-bold text-emerald shadow-lg hover:bg-emerald-soft sm:flex"><Home size={16} aria-hidden="true" />Home</Link>
      </div>
    </div>
  );
}
