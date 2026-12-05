"use client";

import React from "react";
import { motion } from "framer-motion";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  delay = 0,
  y = 26,
  className = "",
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.72,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SplitWordsProps {
  text: string;
  className?: string;
  italicWords?: string[];
  italicClassName?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p";
}

export function SplitWords({
  text,
  className = "",
  italicWords = [],
  italicClassName = "italic text-mustard-600",
  delay = 0,
  as = "h2",
}: SplitWordsProps) {
  const words = text.split(" ");
  const Tag = as;
  const italicSet = new Set(italicWords.map((w) => w.toLowerCase()));

  return (
    <Tag className={className}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,—–!?]/g, "").toLowerCase();
        const isItalic = italicSet.has(clean);
        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom pb-[0.06em]">
            <motion.span
              className={`inline-block ${isItalic ? italicClassName : ""}`}
              initial={{ y: "105%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.68,
                delay: delay + idx * 0.045,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {word}
              {idx < words.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
