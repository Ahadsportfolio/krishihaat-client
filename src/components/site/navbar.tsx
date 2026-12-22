"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ChevronDown, LayoutDashboard, UserRound, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/site/brand";
import { StatusBadge } from "@/components/ui/status-badge";
import { useAuth } from "@/components/providers/auth-provider";
import type { UserRole } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
];

function dashboardFor(role: UserRole) {
  return `/dashboard/${role}`;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    try {
      await signOut();
      toast.success("You have been signed out.");
      setMenuOpen(false);
      router.push("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/5 bg-white/85 backdrop-blur-md">
      <div className="container-page flex h-[76px] items-center justify-between gap-5">
        <Brand />
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative isolate rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${active ? "text-emerald-dark" : "text-slate hover:text-emerald"}`}
              >
                {active && <motion.span layoutId="site-nav-active-pill" className="absolute inset-0 -z-10 rounded-full bg-emerald-soft" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-3 xl:flex">
          {isLoading ? (
            <div className="skeleton h-10 w-28 rounded-full bg-emerald-50" aria-label="Restoring session" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-border bg-white py-1.5 pl-1.5 pr-3 text-left hover:border-emerald/40"
              >
                <span className="grid size-9 place-items-center overflow-hidden rounded-full bg-emerald-soft font-bold text-emerald">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="size-full object-cover" />
                  ) : user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-28 truncate text-sm font-semibold">{user.name}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.98 }} transition={{ duration: 0.16 }} className="absolute right-0 top-14 w-64 origin-top-right rounded-2xl border border-border bg-white p-2 shadow-lg" role="menu">
                    <div className="border-b border-border px-3 py-3">
                      <p className="truncate font-bold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <StatusBadge status={user.role} className="mt-2" />
                    </div>
                    <Link href={dashboardFor(user.role)} role="menuitem" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-emerald-50">
                      <LayoutDashboard size={16} />Dashboard
                    </Link>
                    <Link href="/dashboard/profile" role="menuitem" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-emerald-50">
                      <UserRound size={16} />Profile
                    </Link>
                    <button type="button" role="menuitem" onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-800 hover:bg-rose-50">
                      <LogOut size={16} />Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost rounded-full">Log in</Link>
              <Link href="/register" className="btn rounded-full border-0 bg-emerald px-5 text-white hover:bg-emerald-dark">Join KrishiHaat</Link>
            </>
          )}
        </div>
        <button
          type="button"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
          className="grid size-11 place-items-center rounded-full border border-border bg-white text-slate xl:hidden"
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden border-t border-border bg-white px-4 pb-5 pt-3 xl:hidden">
            <nav className="container-page flex flex-col" aria-label="Mobile navigation">
            {links.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} className={`rounded-xl px-4 py-3 font-semibold ${active ? "bg-emerald-soft text-emerald-dark" : "text-slate"}`}>{link.label}</Link>;
            })}
            <div className="mt-3 flex gap-3 border-t border-border pt-4">
              {isLoading ? (
                <div className="skeleton h-10 w-full rounded-full bg-emerald-50" />
              ) : user ? (
                <>
                  <Link href={dashboardFor(user.role)} onClick={() => setMobileOpen(false)} className="btn flex-1 rounded-full bg-emerald text-white">Dashboard</Link>
                  <Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} className="btn flex-1 rounded-full border-border bg-white">Profile</Link>
                  <button type="button" onClick={logout} className="btn btn-outline flex-1 rounded-full">Logout</button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="btn btn-outline flex-1 rounded-full">Log in</Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)} className="btn flex-1 rounded-full bg-emerald text-white">Register</Link>
                </>
              )}
            </div>
            {user && !isLoading && <div className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-50 px-3 py-3">
              <span className="grid size-10 place-items-center overflow-hidden rounded-full bg-emerald-soft font-bold text-emerald">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="size-full object-cover" />
                ) : user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{user.name}</span><span className="block truncate text-xs text-muted">{user.email}</span></span>
              <StatusBadge status={user.role} />
            </div>}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
