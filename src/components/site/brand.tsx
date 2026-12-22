import Link from "next/link";
import { Leaf, ShoppingBasket } from "lucide-react";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${light ? "text-white" : "text-foreground"}`} aria-label="KrishiHaat home">
      <span className={`relative grid size-10 place-items-center rounded-2xl ${light ? "bg-white/12" : "bg-emerald-soft"} text-emerald`}>
        <ShoppingBasket size={21} strokeWidth={2.2} aria-hidden="true" />
        <Leaf className="absolute -right-1 -top-1 rounded-full bg-white text-amber" size={15} fill="currentColor" aria-hidden="true" />
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight">
        Krishi<span className={light ? "text-amber-200" : "text-emerald"}>Haat</span>
      </span>
    </Link>
  );
}
