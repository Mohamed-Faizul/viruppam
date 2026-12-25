"use client";

import React from "react";
import { DropAnchorProvider } from "@/components/animation/DropAnchorContext";
import GoldenDropStage from "@/components/animation/GoldenDropStage";
import JourneyIndicator from "@/components/animation/JourneyIndicator";
import HeroSection from "@/components/sections/HeroSection";
import StorySection from "@/components/sections/StorySection";
import CollectionSection from "@/components/sections/CollectionSection";
import HomeBrandsSection from "@/components/sections/HomeBrandsSection";
import SpotlightSection from "@/components/sections/SpotlightSection";
import ProcessSection from "@/components/sections/ProcessSection";
import KitchenPourSection from "@/components/sections/KitchenPourSection";
import GallerySection from "@/components/sections/GallerySection";
import FaqSection from "@/components/sections/FaqSection";
import PartnerSection from "@/components/sections/PartnerSection";

export default function HomeExperience() {
  return (
    <DropAnchorProvider>
      {/* Persistent scroll-choreographed Golden Oil Drop traveling across every section */}
      <GoldenDropStage />

      {/* Minimal vertical chapter indicator on wide screens */}
      <JourneyIndicator />

      {/* 1. Hero — Wooden Mara Chekku enters from LEFT, settles, presses & releases the drop */}
      <HeroSection />

      {/* 2. Our Story — Drop swoops left & morphs color across Coconut, Groundnut, Sesame & Chekku */}
      <StorySection />

      {/* 3. The Collection — Drop glides above the 3 oil cards & follows your hover */}
      <CollectionSection />

      {/* 4. House brands — animated entry for the three labels, featuring Kavigai packs */}
      <HomeBrandsSection />

      {/* 5. Viruppam product spotlight — directly below Our Trusted Brands and before the five process stages */}
      <SpotlightSection />

      {/* 5. Our Process — Drop rides through the 5 unhurried stages with live visual transformations */}
      <ProcessSection />

      {/* 6. First Pour & Why VIRUPPAM — Dark emerald sanctuary where drop lands in the warm tadka ring */}
      <KitchenPourSection />

      {/* 7. Inside the Mill Gallery — Filterable editorial photography with lightbox */}
      <GallerySection limit={6} />

      {/* 8. Concise FAQs */}
      <FaqSection compact />

      {/* 9. Partner With Us — Poetic finale: Drop docks inside the VIRUPPAM circular logo crest! */}
      <PartnerSection />
    </DropAnchorProvider>
  );
}
