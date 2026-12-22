import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Brand } from "@/components/site/brand";
import { CopyrightYear } from "@/components/site/copyright-year";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.1L5.7 22H2.5l7.3-8.4L1.8 2h6.5l4.5 6.5L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
    </svg>
  );
}

const footerCategories = [
  { label: "Seasonal fruit", value: "Fruit" },
  { label: "Fresh vegetables", value: "Vegetable" },
  { label: "Rice & grains", value: "Rice & Grain" },
  { label: "Honey & dairy", value: "Honey & Dairy" },
  { label: "Fresh fish", value: "Fish" },
  { label: "Spices", value: "Spice" },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-[#0c2918] text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1.1fr]">
        <div>
          <Brand light />
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">Good food begins at the source. Bring Bangladesh&apos;s seasonal harvest from farmer to home, with care at every step.</p>
          <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="KrishiHaat on X" className="mt-5 inline-grid size-10 place-items-center rounded-full border border-white/25 hover:bg-white/10"><XIcon /></a>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white/70">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link className="hover:text-amber-200" href="/">Home</Link></li>
            <li><Link className="hover:text-amber-200" href="/batches">Harvest batches</Link></li>
            <li><Link className="hover:text-amber-200" href="/assistant">Harvest assistant</Link></li>
            <li><Link className="hover:text-amber-200" href="/about">About us</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white/70">From the fields</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/85">
            {footerCategories.map(({ label, value }) => <li key={label}><Link className="transition-colors hover:text-amber-200" href={`/batches?category=${encodeURIComponent(value)}`}>{label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white/70">Get in touch</h2>
          <ul className="mt-4 space-y-4 text-sm text-white/85">
            <li className="flex gap-3"><Mail size={17} className="shrink-0 text-amber-200" /><a href="mailto:hello@krishihaat.com">hello@krishihaat.com</a></li>
            <li className="flex gap-3"><Phone size={17} className="shrink-0 text-amber-200" /><a href="tel:+8801700000000">+880 1700-000000</a></li>
            <li className="flex gap-3"><MapPin size={17} className="shrink-0 text-amber-200" />Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-page flex flex-col justify-between gap-2 py-5 text-xs text-white/70 sm:flex-row">
          <p>© <CopyrightYear /> KrishiHaat. Grown with care in Bangladesh.</p>
          <p>Fresh from the source, fair for everyone.</p>
        </div>
      </div>
    </footer>
  );
}
