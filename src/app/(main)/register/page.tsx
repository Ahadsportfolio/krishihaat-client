import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return <Suspense fallback={<div className="container-page py-16"><div className="skeleton mx-auto h-[650px] max-w-xl rounded-[2rem]" /></div>}><AuthForm mode="register" /></Suspense>;
}
