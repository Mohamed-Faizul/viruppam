"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDropAnchor, type DropMood, type SectionKey } from "./DropAnchorContext";
import LiquidDropSvg from "./LiquidDropSvg";

interface AnchorConfig {
  key: SectionKey;
  selector: string;
  scale: number;
  arcOffset: number; // horizontal curve bulge while traveling TO next anchor
}

const ANCHORS: AnchorConfig[] = [
  { key: "hero", selector: '[data-drop-anchor="hero"]', scale: 1.08, arcOffset: 110 },
  { key: "story", selector: '[data-drop-anchor="story"]', scale: 0.94, arcOffset: -120 },
  { key: "collection", selector: '[data-drop-anchor="collection"]', scale: 0.48, arcOffset: 90 },
  { key: "spotlight", selector: '[data-drop-anchor="spotlight"]', scale: 0.34, arcOffset: -100 },
  { key: "process", selector: '[data-drop-anchor="process"]', scale: 0.72, arcOffset: 100 },
  { key: "kitchen", selector: '[data-drop-anchor="kitchen"]', scale: 0.62, arcOffset: -80 },
  { key: "partner", selector: '[data-drop-anchor="partner"]', scale: 0.41, arcOffset: 0 },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function GoldenDropStage() {
  const {
    introPhase,
    activeMood,
    hoveredCollectionIndex,
    spotlightCategory,
    activeProcessStage,
    setBottleFilled,
    setActiveSection,
    setDockedInCrest,
  } = useDropAnchor();

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trailRef = useRef<HTMLDivElement | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [glint, setGlint] = useState({ x: 0, y: 0 });
  const [visualState, setVisualState] = useState<{
    section: SectionKey;
    mood: DropMood;
    showSeeds: boolean;
    showChekkuRing: boolean;
    showSunRays: boolean;
    showClothWeave: boolean;
    showSeal: boolean;
  }>({
    section: "hero",
    mood: "groundnut",
    showSeeds: false,
    showChekkuRing: false,
    showSunRays: false,
    showClothWeave: false,
    showSeal: false,
  });

  // Mutable refs for 60fps animation loop without React re-renders
  const currentRef = useRef({
    x: 0,
    y: 0,
    scale: 1,
    opacity: 0,
    rot: 0,
    sx: 1,
    sy: 1,
    initialized: false,
  });
  const prevScrollY = useRef(0);
  const velocityRef = useRef(0);
  const lastHoverIdx = useRef<number | null>(null);
  const lastMoodRef = useRef<DropMood>("groundnut");
  const lastSpotlightCat = useRef(spotlightCategory);
  const lastProcessStage = useRef(activeProcessStage);
  const introPhaseRef = useRef(introPhase);
  const lastReportedSection = useRef<SectionKey>("hero");
  const lastBottleFilled = useRef(false);
  const lastDocked = useRef(false);

  useEffect(() => {
    lastHoverIdx.current = hoveredCollectionIndex;
  }, [hoveredCollectionIndex]);

  useEffect(() => {
    lastMoodRef.current = activeMood;
  }, [activeMood]);

  useEffect(() => {
    lastSpotlightCat.current = spotlightCategory;
  }, [spotlightCategory]);

  useEffect(() => {
    lastProcessStage.current = activeProcessStage;
  }, [activeProcessStage]);

  useEffect(() => {
    introPhaseRef.current = introPhase;
  }, [introPhase]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setGlint({ x: nx, y: ny });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [isDesktop]);

  useEffect(() => {
    if (!isDesktop) return;

    let rafId = 0;

    const getAnchorCenter = (selector: string) => {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        docY: r.top + r.height / 2 + window.scrollY,
        rect: r,
      };
    };

    const tick = (now: number) => {
      const vh = window.innerHeight;
      const sy = window.scrollY;
      const rawVel = sy - prevScrollY.current;
      prevScrollY.current = sy;
      velocityRef.current = velocityRef.current * 0.84 + rawVel * 0.16;

      const phase = introPhaseRef.current;
      const ready = phase === "landed";

      // Measure all anchor points
      const pts = ANCHORS.map((cfg) => {
        let sel = cfg.selector;
        if (cfg.key === "collection" && lastHoverIdx.current !== null) {
          const cardAnchor = document.querySelector<HTMLElement>(
            `[data-drop-card="${lastHoverIdx.current}"]`
          );
          if (cardAnchor) {
            const cr = cardAnchor.getBoundingClientRect();
            return {
              cfg,
              x: cr.left + cr.width / 2,
              y: cr.top + cr.height / 2,
              docY: cr.top + cr.height / 2 + sy,
            };
          }
        }
        const c = getAnchorCenter(sel);
        if (!c) return null;
        return { cfg, x: c.x, y: c.y, docY: c.docY };
      }).filter((p): p is NonNullable<typeof p> => p !== null);

      if (pts.length > 0 && wrapRef.current) {
        const focusDocY = sy + vh * 0.48;

        // Find surrounding anchor pair along document Y
        let idxA = 0;
        let idxB = 0;
        let t = 0;

        if (focusDocY <= pts[0].docY) {
          idxA = 0;
          idxB = 0;
          t = 0;
        } else if (focusDocY >= pts[pts.length - 1].docY) {
          idxA = pts.length - 1;
          idxB = pts.length - 1;
          t = 0;
        } else {
          for (let i = 0; i < pts.length - 1; i++) {
            if (focusDocY >= pts[i].docY && focusDocY <= pts[i + 1].docY) {
              idxA = i;
              idxB = i + 1;
              const rawT =
                (focusDocY - pts[i].docY) /
                Math.max(1, pts[i + 1].docY - pts[i].docY);
              // Hold nicely near each anchor before arcing smoothly to the next!
              t = smoothstep(0.14, 0.86, rawT);
              break;
            }
          }
        }

        const a = pts[idxA];
        const b = pts[idxB];

        // Cubic-style quadratic Bezier S-curve arc between anchors
        const arc = Math.sin(t * Math.PI) * a.cfg.arcOffset;
        const targetX = a.x + (b.x - a.x) * t + arc;
        // Keep viewport Y anchored cleanly between stations
        const targetY = a.y + (b.y - a.y) * t;
        const targetScale = a.cfg.scale + (b.cfg.scale - a.cfg.scale) * t;

        // Gentle organic idle float when resting
        const idleBob =
          (1 - Math.sin(t * Math.PI)) * Math.sin(now * 0.0028) * 5.5;

        // Determine nearest logical section
        const nearest = t < 0.5 ? a.cfg.key : b.cfg.key;
        if (nearest !== lastReportedSection.current) {
          lastReportedSection.current = nearest;
          setActiveSection(nearest);
        }

        // Bottle plunge check inside Spotlight!
        const isAtSpotlight =
          (a.cfg.key === "spotlight" && t < 0.32) ||
          (b.cfg.key === "spotlight" && t > 0.68);
        if (isAtSpotlight !== lastBottleFilled.current) {
          lastBottleFilled.current = isAtSpotlight;
          setBottleFilled(isAtSpotlight);
        }

        // Hide drop momentarily once it dives deep inside the glass bottle neck
        let targetOpacity = ready ? 1 : 0;
        if (isAtSpotlight) {
          const distToSpot =
            a.cfg.key === "spotlight" ? t / 0.32 : (1 - t) / 0.32;
          targetOpacity = ready ? Math.min(1, distToSpot * 0.95) : 0;
        }

        // Hide below footer if past partner section far offscreen
        if (pts[pts.length - 1].y < -160) {
          targetOpacity = 0;
        }

        // Docked inside the Partner VIRUPPAM logo crest!
        const isDocked =
          nearest === "partner" &&
          Math.abs(pts[pts.length - 1].y - targetY) < 28 &&
          t < 0.15;
        if (isDocked !== lastDocked.current) {
          lastDocked.current = isDocked;
          setDockedInCrest(isDocked);
        }

        const cur = currentRef.current;
        if (!cur.initialized) {
          cur.x = targetX;
          cur.y = targetY;
          cur.scale = targetScale;
          cur.opacity = targetOpacity;
          cur.initialized = true;
        } else {
          // If user scrolled down BEFORE intro ended, immediately reveal drop!
          if (sy > 120 && targetOpacity === 0 && !isAtSpotlight) {
            targetOpacity = 1;
          }
          const lerp = nearest === "collection" ? 0.15 : 0.14;
          cur.x += (targetX - cur.x) * lerp;
          cur.y += (targetY + (isDocked ? 0 : idleBob) - cur.y) * lerp;
          cur.scale += (targetScale - cur.scale) * 0.14;
          cur.opacity += (targetOpacity - cur.opacity) * 0.18;
        }

        // Liquid viscous stretch & lean driven by scroll velocity + horizontal motion
        const dx = targetX - cur.x;
        const speedY = Math.min(48, Math.abs(velocityRef.current));
        const stretchAmount = isDocked ? 0 : Math.min(0.24, speedY * 0.0055);
        const targetSy = 1 + stretchAmount;
        const targetSx = 1 - stretchAmount * 0.58;
        const targetRot = isDocked
          ? 0
          : Math.max(-22, Math.min(22, -dx * 0.14));

        cur.sx += (targetSx - cur.sx) * 0.2;
        cur.sy += (targetSy - cur.sy) * 0.2;
        cur.rot += (targetRot - cur.rot) * 0.16;

        wrapRef.current.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${cur.rot.toFixed(2)}deg) scale(${(cur.scale * cur.sx).toFixed(3)}, ${(cur.scale * cur.sy).toFixed(3)})`;
        wrapRef.current.style.opacity = cur.opacity.toFixed(3);

        // Micro trailing satellite droplet when scrolling briskly
        if (trailRef.current) {
          const trailVisible = speedY > 5 && cur.opacity > 0.4 && !isDocked;
          const trailOffsetY = velocityRef.current > 0 ? -56 : 56;
          trailRef.current.style.transform = `translate3d(${(cur.x - dx * 0.18).toFixed(1)}px, ${(cur.y + trailOffsetY * cur.scale).toFixed(1)}px, 0) translate(-50%, -50%) scale(${(cur.scale * 0.24).toFixed(3)})`;
          trailRef.current.style.opacity = trailVisible
            ? Math.min(0.65, speedY * 0.025).toFixed(2)
            : "0";
        }

        // Compute mood & stage accessories
        let nextMood: DropMood = "groundnut";
        if (nearest === "story") nextMood = lastMoodRef.current;
        else if (nearest === "collection") {
          if (lastHoverIdx.current === 0) nextMood = "coconut";
          else if (lastHoverIdx.current === 1) nextMood = "groundnut";
          else if (lastHoverIdx.current === 2) nextMood = "sesame";
          else nextMood = "groundnut";
        } else if (nearest === "spotlight") nextMood = lastSpotlightCat.current;
        else if (nearest === "process") nextMood = "groundnut";
        else if (nearest === "kitchen") nextMood = "sesame";
        else if (nearest === "partner") nextMood = "groundnut";

        const ps = lastProcessStage.current;
        const showSeeds = nearest === "story" && nextMood !== "chekku";
        const showChekkuRing =
          (nearest === "story" && nextMood === "chekku") ||
          (nearest === "process" && ps === 2);
        const showSunRays = nearest === "process" && ps === 1;
        const showClothWeave = nearest === "process" && ps === 3;
        const showSeal = nearest === "process" && ps === 4;

        setVisualState((prev) => {
          if (
            prev.section === nearest &&
            prev.mood === nextMood &&
            prev.showSeeds === showSeeds &&
            prev.showChekkuRing === showChekkuRing &&
            prev.showSunRays === showSunRays &&
            prev.showClothWeave === showClothWeave &&
            prev.showSeal === showSeal
          ) {
            return prev;
          }
          return {
            section: nearest,
            mood: nextMood,
            showSeeds,
            showChekkuRing,
            showSunRays,
            showClothWeave,
            showSeal,
          };
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDesktop, setActiveSection, setBottleFilled, setDockedInCrest]);

  if (!isDesktop) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Trailing velocity micro-droplet */}
      <div
        ref={trailRef}
        className="fixed left-0 top-0 h-20 w-20 will-change-transform transition-opacity duration-200"
        style={{ opacity: 0 }}
      >
        <div className="h-full w-full rounded-full bg-gradient-to-b from-mustard-300 to-mustard-600 blur-[1px]" />
      </div>

      {/* The Hero Traveling Golden Oil Drop */}
      <div
        ref={wrapRef}
        className="fixed left-0 top-0 will-change-transform"
        style={{ opacity: 0 }}
      >
        <LiquidDropSvg
          mood={visualState.mood}
          glintX={glint.x}
          glintY={glint.y}
          showSeeds={visualState.showSeeds}
          showChekkuRing={visualState.showChekkuRing}
          showSunRays={visualState.showSunRays}
          showClothWeave={visualState.showClothWeave}
          showSeal={visualState.showSeal}
          className="h-44 w-44"
        />
      </div>
    </div>
  );
}
