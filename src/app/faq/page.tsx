import type { Metadata } from "next";
import FaqSection from "@/components/sections/FaqSection";

export const metadata: Metadata = {
  title: "FAQs",
  description:
    "Frequently asked questions about VIRUPPAM cold-pressed and wood-pressed oils from Theni.",
};

export default function FaqPage() {
  return <FaqSection />;
}
