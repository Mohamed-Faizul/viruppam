import type { Metadata } from "next";
import GallerySection from "@/components/sections/GallerySection";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "From sun-drying seeds near Vaigai Dam to sealing every bottle — see how VIRUPPAM oils are made.",
};

export default function GalleryPage() {
  return <GallerySection standalone />;
}
