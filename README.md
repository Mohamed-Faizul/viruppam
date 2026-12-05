# VIRUPPAM — Animated Cold-Pressed Oils Website (Next.js)

Scroll-choreographed Next.js redesign for **VIRUPPAM** (*Tradition in every drop*), crafted with App Router, TypeScript, Tailwind CSS v4, and Framer Motion.

## Signature Animations
1. **Left-Arrival Mara Chekku Intro (`src/components/animation/ChekkuIntro.tsx`)**  
   Inspired by the viral egg-website arrival mechanic: a sculpted wooden Mara Chekku press enters from the left with playful rhythmic bounce, settles down, turns its wooden pestle to press seeds, stretches a glowing liquid-gold strand from the brass spout, and releases the hero **Golden Oil Drop** (with a **Replay press** button).
2. **Scroll-Choreographed Traveling Golden Drop (`src/components/animation/GoldenDropStage.tsx`)**  
   Measures live DOM anchors (`data-drop-anchor`) and animates a single persistent 3D-shaded oil drop along smooth curved S-arcs with scroll-velocity liquid stretch:
   - **Hero** → lands on the brass ripple pedestal
   - **Our Story** → morphs tint across *Coconut (ivory pearl)*, *Groundnut (honey gold)*, *Sesame (deep amber)* & *The Chekku (rotating press halo)*
   - **The Collection** → floats on a runway above the 3 oil cards and glides horizontally to whichever bottle you hover
   - **Product Spotlight** → plunges straight into the open glass bottle neck, lifting liquid level & bubbles inside the 3D drag-to-rotate bottle
   - **Our Process** → rides beside the 5 stages (sun rays → chekku wheel → muslin cloth weave → green freshness seal)
   - **Pure From The First Pour** → lands in the glowing dark-emerald aroma ring
   - **Partner With Us** → docks directly inside the empty VIRUPPAM circular logo crest to complete the brand emblem
3. **Interactive Drag-to-Rotate Glass Oil Bottle (`src/components/animation/OilBottle3D.tsx`)**  
   Real-time pointer rotation, shifting glass specular highlights, animated oil meniscus wave, rising micro-bubbles, cork lift animation, and Tamil + English label.

## Quick Start
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

## Key Editable Files
- `src/data/site.ts` — Phone, WhatsApp number, email, hours, Office & Pressing Unit addresses, nav links
- `src/data/products.ts` — All 6 products, Tamil names, exact pack sizes, prices & MRPs, benefits, color palettes
- `src/data/content.ts` — Story chapters, 5 process stages, comparison table, Why VIRUPPAM pillars, gallery items, FAQs
- `src/components/BrandLogo.tsx` — Exact VIRUPPAM SVG crest & wordmark
- `src/components/animation/` — All animation modules (`ChekkuIntro`, `GoldenDropStage`, `LiquidDropSvg`, `OilBottle3D`, `DropAnchorContext`, `JourneyIndicator`, `ScrollReveal`)
- `src/components/sections/` — One file per homepage section for easy single-file updates
- `public/images/` — Optimized `.webp` editorial studio imagery
