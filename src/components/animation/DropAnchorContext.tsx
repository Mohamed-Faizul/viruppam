"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { OilCategory } from "@/data/products";

export type IntroPhase =
  | "entering"
  | "settling"
  | "pressing"
  | "dropping"
  | "landed";

export type DropMood = OilCategory | "chekku";

export type SectionKey =
  | "hero"
  | "story"
  | "collection"
  | "spotlight"
  | "process"
  | "kitchen"
  | "gallery"
  | "partner";

interface DropAnchorContextValue {
  introPhase: IntroPhase;
  introRunId: number;
  replayIntro: () => void;
  activeMood: DropMood;
  setActiveMood: (mood: DropMood) => void;
  activeStoryIndex: number;
  setActiveStoryIndex: (idx: number) => void;
  hoveredCollectionIndex: number | null;
  setHoveredCollectionIndex: (idx: number | null) => void;
  spotlightCategory: OilCategory;
  setSpotlightCategory: (cat: OilCategory) => void;
  bottleFilled: boolean;
  setBottleFilled: (v: boolean) => void;
  activeProcessStage: number;
  setActiveProcessStage: (idx: number) => void;
  activeSection: SectionKey;
  setActiveSection: (key: SectionKey) => void;
  dockedInCrest: boolean;
  setDockedInCrest: (v: boolean) => void;
}

const DropAnchorContext = createContext<DropAnchorContextValue | null>(null);

export function DropAnchorProvider({ children }: { children: React.ReactNode }) {
  const [introPhase, setIntroPhase] = useState<IntroPhase>("entering");
  const [introRunId, setIntroRunId] = useState(0);
  const [activeMood, setActiveMood] = useState<DropMood>("groundnut");
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [hoveredCollectionIndex, setHoveredCollectionIndex] = useState<number | null>(null);
  const [spotlightCategory, setSpotlightCategory] = useState<OilCategory>("groundnut");
  const [bottleFilled, setBottleFilled] = useState(false);
  const [activeProcessStage, setActiveProcessStage] = useState(0);
  const [activeSection, setActiveSection] = useState<SectionKey>("hero");
  const [dockedInCrest, setDockedInCrest] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const runIntroSequence = useCallback(() => {
    clearTimers();
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setIntroPhase("landed");
      return;
    }

    setIntroPhase("entering");
    timersRef.current.push(
      window.setTimeout(() => setIntroPhase("settling"), 900),
      window.setTimeout(() => setIntroPhase("pressing"), 1380),
      window.setTimeout(() => setIntroPhase("dropping"), 2050),
      window.setTimeout(() => setIntroPhase("landed"), 2680)
    );
  }, []);

  useEffect(() => {
    runIntroSequence();
    return clearTimers;
  }, [runIntroSequence, introRunId]);

  const replayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveMood("groundnut");
    setIntroRunId((n) => n + 1);
  }, []);

  return (
    <DropAnchorContext.Provider
      value={{
        introPhase,
        introRunId,
        replayIntro,
        activeMood,
        setActiveMood,
        activeStoryIndex,
        setActiveStoryIndex,
        hoveredCollectionIndex,
        setHoveredCollectionIndex,
        spotlightCategory,
        setSpotlightCategory,
        bottleFilled,
        setBottleFilled,
        activeProcessStage,
        setActiveProcessStage,
        activeSection,
        setActiveSection,
        dockedInCrest,
        setDockedInCrest,
      }}
    >
      {children}
    </DropAnchorContext.Provider>
  );
}

export function useDropAnchor() {
  const ctx = useContext(DropAnchorContext);
  if (!ctx) {
    throw new Error("useDropAnchor must be used within DropAnchorProvider");
  }
  return ctx;
}

export function useOptionalDropAnchor() {
  return useContext(DropAnchorContext);
}
