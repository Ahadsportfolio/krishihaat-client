import Link from "next/link";
import { ArrowLeft, Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f6ef] px-5 py-16">
      <section className="max-w-xl text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-emerald-soft text-emerald"><Sprout size={31} /></span>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-emerald">A little off the path</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold text-[#173b2b]">404 — page not found</h1>
        <p className="mt-4 leading-7 text-muted">Looks like this page hasn’t grown here. Let’s get you back to fresh harvests and familiar fields.</p>
        <Link href="/" className="btn mt-7 rounded-full bg-emerald px-6 text-white hover:bg-emerald-dark"><ArrowLeft size={17} />Back to home</Link>
      </section>
    </main>
  );
}
