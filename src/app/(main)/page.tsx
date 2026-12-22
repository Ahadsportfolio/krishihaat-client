import type { Metadata } from "next";
import { HomeContent } from "@/components/home-content";

export const metadata: Metadata = { title: "Farm-to-Home Harvests" };

export default function HomePage() {
  return <HomeContent />;
}
