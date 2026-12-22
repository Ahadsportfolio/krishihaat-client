import type { Metadata } from "next";
import { HarvestChat } from "@/components/assistant/chat";

export const metadata: Metadata = { title: "AI Harvest Assistant" };

export default function AssistantPage() {
  return <HarvestChat />;
}
