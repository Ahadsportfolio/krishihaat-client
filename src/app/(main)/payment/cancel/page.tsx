import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentResult } from "@/components/payment/payment-result";

export const metadata: Metadata = { title: "Checkout cancelled" };

export default function PaymentCancelPage() {
  return <Suspense fallback={<div className="container-page py-16"><div className="skeleton mx-auto h-96 max-w-2xl rounded-[2rem]" /></div>}><PaymentResult kind="cancel" /></Suspense>;
}
