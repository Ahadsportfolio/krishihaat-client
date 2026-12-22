import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Handshake, Leaf, MapPinned, Sprout } from "lucide-react";

export const metadata: Metadata = { title: "About KrishiHaat" };

const principles = [
  { icon: Sprout, title: "Grown with intention", text: "Upcoming harvests are listed with clear crop, farm, district, and availability details." },
  { icon: Handshake, title: "A direct connection", text: "Buyers can pre-order from farmer groups, helping the people who grow our food plan ahead." },
  { icon: MapPinned, title: "Rooted locally", text: "We celebrate Bangladesh’s diverse crops and farming communities across all 64 districts." },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-[#eaf1e7] py-16 sm:py-24">
        <div className="container-page max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald"><Leaf size={16} />Our story</span>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight sm:text-6xl">A more thoughtful way to bring the harvest home.</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate">KrishiHaat connects buyers with verified farmer groups in Bangladesh. We make it easier to discover seasonal produce, pre-order directly, and know more about the people and places behind your food.</p>
        </div>
      </section>
      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {principles.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-3xl border border-border bg-white p-7"><span className="grid size-12 place-items-center rounded-2xl bg-emerald-soft text-emerald"><Icon /></span><h2 className="mt-5 font-display text-xl font-bold">{title}</h2><p className="mt-3 leading-7 text-muted">{text}</p></article>)}
        </div>
        <div className="mt-14 grid gap-8 rounded-[2rem] bg-[#143e2b] p-8 text-white sm:p-12 md:grid-cols-[1fr_auto] md:items-center">
          <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-amber-200">From farm to home</p><h2 className="mt-3 font-display text-3xl font-extrabold">Choose. Pre-order. Enjoy the harvest.</h2><p className="mt-4 max-w-2xl leading-7 text-white/75">Browse open harvest batches, choose a quantity in whole kilograms, and check out securely. Once the harvest is ready, your farmer prepares it for delivery.</p></div>
          <Link href="/batches" className="btn rounded-full border-0 bg-amber-200 text-[#2e260f] hover:bg-amber-100">Explore harvests<ArrowRight size={17} /></Link>
        </div>
      </section>
    </div>
  );
}
