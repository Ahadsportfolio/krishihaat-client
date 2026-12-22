"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Bot, LoaderCircle, Send, Sparkles, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import type { AssistantReply } from "@/lib/types";

type Message = {
  role: "assistant" | "user";
  content: string;
  recommendedBatches?: AssistantReply["recommendedBatches"];
};

const suggestions = [
  "What fruits are coming into season?",
  "Find a harvest near Dhaka",
  "How does pre-ordering work?",
  "Tips for storing fresh mangoes",
];

export function HarvestChat() {
  const router = useRouter();
  const { user, apiFetch: authFetch } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I’m your KrishiHaat Harvest Assistant. Ask me about seasonal crops, upcoming harvests, pre-ordering, or how to keep your produce fresh." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    if (!user) {
      toast.info("Sign in with a buyer account to chat with the Harvest Assistant.");
      router.push(`/login?redirect=${encodeURIComponent("/assistant")}`);
      return;
    }
    if (user.role !== "user") {
      toast.info("The Harvest Assistant is available to buyer accounts.");
      return;
    }
    setInput("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    setLoading(true);
    try {
      const response = await authFetch<AssistantReply>("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ message }),
      });
      setMessages((current) => [...current, {
        role: "assistant",
        content: response.reply,
        recommendedBatches: response.recommendedBatches,
      }]);
    } catch (cause) {
      const messageText = cause instanceof Error ? cause.message : "The assistant couldn't respond right now.";
      setError(messageText);
      toast.error(messageText);
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-soft text-emerald"><Sparkles /></span>
        <p className="mt-5 text-sm font-bold uppercase tracking-[0.16em] text-emerald">Your seasonal guide</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Ask the Harvest Assistant</h1>
        <p className="mt-4 leading-7 text-muted">Get grounded suggestions about live harvests, crop seasons, ordering, and keeping your produce fresh.</p>
      </div>
      <section className="mx-auto mt-9 flex min-h-[560px] max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-border bg-white shadow-[0_16px_60px_rgba(28,54,39,0.07)]">
        <div className="flex items-center gap-3 border-b border-border bg-[#f4f7f2] px-5 py-4 sm:px-7">
          <span className="grid size-10 place-items-center rounded-2xl bg-emerald text-white"><Bot size={20} /></span>
          <div><h2 className="font-bold">KrishiHaat Harvest Assistant</h2><p className="text-xs text-muted">Answers about harvests and seasonal food</p></div>
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-emerald"><span className="size-2 rounded-full bg-emerald" />Ready to help</span>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-7" aria-live="polite">
          {messages.map((message, index) => (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={`flex items-start gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`} key={`${message.role}-${index}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${message.role === "user" ? "bg-amber-soft text-amber" : "bg-emerald-soft text-emerald"}`}>{message.role === "user" ? <UserRound size={17} /> : <Bot size={17} />}</span>
              <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-7 ${message.role === "user" ? "rounded-tr-sm bg-emerald text-white" : "rounded-tl-sm bg-[#f4f7f2] text-slate"}`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.recommendedBatches?.length ? <div className="mt-4 space-y-2">{message.recommendedBatches.map((batch) => <Link key={batch.id} href={`/batches/${batch.id}`} className="flex items-center justify-between gap-4 rounded-xl border border-emerald/15 bg-white p-3 text-left hover:border-emerald/40"><span><span className="block font-bold text-emerald-dark">{batch.title}</span><span className="text-xs text-muted">{batch.cropName} · {batch.district} · ৳{batch.pricePerKg}/kg</span></span><ArrowRight size={16} className="shrink-0 text-emerald" /></Link>)}</div> : null}
              </div>
            </motion.div>
          ))}
          {loading && <div className="flex items-center gap-3 text-sm text-muted"><span className="grid size-9 place-items-center rounded-full bg-emerald-soft text-emerald"><LoaderCircle size={17} className="animate-spin" /></span><span className="rounded-2xl rounded-tl-sm bg-[#f4f7f2] px-4 py-3">Finding a helpful answer<span className="inline-flex w-5 justify-start"><motion.span animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1.2, repeat: Infinity }}>…</motion.span></span></span></div>}
          {error && <div role="alert" className="ml-12 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"><p className="font-bold">We couldn’t get an answer just now.</p><p className="mt-1">{error}</p><button type="button" onClick={() => setError("")} className="mt-2 font-bold underline">Dismiss</button></div>}
          {messages.length === 1 && <div className="ml-12"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Try asking</p><div className="flex flex-wrap gap-2">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => void sendMessage(suggestion)} className="rounded-full border border-border bg-white px-3 py-2 text-xs font-semibold text-slate hover:border-emerald/40 hover:bg-emerald-50">{suggestion}</button>)}</div></div>}
        </div>
        <form onSubmit={submit} className="border-t border-border bg-white p-4 sm:p-6">
          <label className="sr-only" htmlFor="assistant-message">Ask a question</label>
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-[#fbfcfa] p-2 focus-within:border-emerald/60 focus-within:ring-2 focus-within:ring-emerald/10">
            <textarea id="assistant-message" rows={1} maxLength={2000} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(input); } }} placeholder="Ask about crops, harvests, or ordering…" className="max-h-32 min-h-11 flex-1 resize-y bg-transparent px-3 py-3 text-sm outline-none" />
            <button type="submit" aria-label="Send message" disabled={!input.trim() || loading} className="btn size-11 min-h-11 rounded-xl border-0 bg-emerald text-white hover:bg-emerald-dark disabled:bg-slate-300"><Send size={17} /></button>
          </div>
          {!user && <p className="mt-2 text-center text-xs text-muted">Sign in as a buyer to send a message.</p>}
          <p className="mt-2 text-center text-[11px] text-muted">Harvest guidance is informational. Always review batch details before ordering.</p>
        </form>
      </section>
    </div>
  );
}
