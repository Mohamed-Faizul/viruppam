"use client";

import React from "react";
import { motion } from "framer-motion";
import { buildWhatsAppUrl } from "@/data/site";

export default function WhatsAppFloat() {
  const href = buildWhatsAppUrl(
    "Hello VIRUPPAM, I'd like to know more about your oils."
  );

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 1.4, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.96 }}
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-cream/30 bg-[#1B6E41] px-4 py-3 text-sm font-medium text-white shadow-[0_14px_34px_-10px_rgba(18,39,28,0.55)] transition-colors hover:bg-[#155934]"
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/30" />
        <svg
          viewBox="0 0 24 24"
          className="relative h-5 w-5 fill-current"
          aria-hidden="true"
        >
          <path d="M12.03 2C6.5 2 2.02 6.48 2.02 12c0 1.76.46 3.48 1.34 5l-1.42 5.18 5.31-1.39A9.96 9.96 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2zm5.82 14.12c-.25.7-1.44 1.34-2 1.42-.51.08-1.16.11-1.88-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.94-4.3-5.09-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.72-.18 1.42z" />
        </svg>
      </span>
      <span className="hidden sm:inline">WhatsApp Us</span>
    </motion.a>
  );
}
