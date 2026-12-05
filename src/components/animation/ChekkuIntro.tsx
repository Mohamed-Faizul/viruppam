"use client";

import React from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useDropAnchor } from "./DropAnchorContext";
import LiquidDropSvg from "./LiquidDropSvg";

/**
 * Hero Mara Chekku Left-Arrival Intro Animation
 * Directly inspired by the viral egg website reel:
 * 1. "entering"  — Traditional carved wooden Mara Chekku press rolls/steps in from the LEFT side with playful bounce cadence.
 * 2. "settling"  — Sits down with warm squash-and-stretch settle + golden dust puff.
 * 3. "pressing"  — Wooden pestle twists down & crushes fresh groundnut, coconut & sesame seeds while a golden oil neck swells from the brass spout.
 * 4. "dropping"  — Viscous oil drop detaches & falls cleanly into the glowing brass dish with concentric ripples.
 * 5. "landed"    — Hands off the drop seamlessly to GoldenDropStage (on desktop) so scrolling sends that SAME drop flying across every section!
 */
export default function ChekkuIntro() {
  const { introPhase, introRunId, replayIntro } = useDropAnchor();

  const isEntering = introPhase === "entering";
  const isSettling = introPhase === "settling";
  const isPressing = introPhase === "pressing";
  const isDropping = introPhase === "dropping";
  const isLanded = introPhase === "landed";

  return (
    <div
      key={introRunId}
      className="relative mx-auto flex h-[370px] w-full max-w-[540px] select-none items-center justify-center sm:h-[430px] lg:h-[490px]"
    >
      {/* Subtle radial warm sunlight spotlight behind stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_55%_52%,rgba(235,197,108,0.34),rgba(250,246,236,0)_68%)]"
      />

      {/* Decorative delicate botanical circular track */}
      <svg
        viewBox="0 0 420 420"
        aria-hidden="true"
        className="pointer-events-none absolute h-[340px] w-[340px] text-forest/12 animate-slow-spin sm:h-[400px] sm:w-[400px]"
      >
        <circle
          cx="210"
          cy="210"
          r="192"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle cx="210" cy="18" r="4" fill="#D6A13B" />
        <circle cx="402" cy="210" r="3" fill="#71824C" />
        <circle cx="210" cy="402" r="3.5" fill="#234B35" />
      </svg>

      {/* Subtle status pill showing the live moment */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="absolute left-2 top-2 z-20 flex items-center gap-2 rounded-full border border-forest/12 bg-cream-100/90 px-3 py-1.5 text-[11px] font-medium text-forest shadow-sm backdrop-blur-sm sm:left-4 sm:top-4"
      >
        <span className="relative flex h-2 w-2 items-center justify-center">
          {(isPressing || isDropping) && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mustard" />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full transition-colors ${
              isPressing || isDropping
                ? "bg-mustard"
                : isLanded
                ? "bg-forest"
                : "bg-olive"
            }`}
          />
        </span>
        <span>
          {isEntering && "Mara Chekku arriving…"}
          {isSettling && "Settling Vagai wood press…"}
          {isPressing && "Slow cool press · ≤ 40°C"}
          {isDropping && "First golden drop released"}
          {isLanded && "Ready — scroll to follow the drop"}
        </span>
      </motion.div>

      {/* Replay intro button once settled */}
      {isLanded && (
        <motion.button
          type="button"
          onClick={replayIntro}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="absolute right-2 top-2 z-20 inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-cream-100/90 px-3 py-1.5 text-[11px] font-medium text-forest shadow-sm backdrop-blur-sm transition hover:border-mustard hover:bg-mustard-100/60 sm:right-4 sm:top-4"
          aria-label="Replay oil press intro animation"
        >
          <RotateCcw className="h-3 w-3 text-mustard-600" />
          Replay press
        </motion.button>
      )}

      {/* === LEFT-SIDE ARRIVING WOODEN MARA CHEKKU PRESS (The "Chicken" analog!) === */}
      <motion.div
        className="pointer-events-none absolute left-[-18px] top-[52%] z-10 w-[235px] -translate-y-1/2 sm:left-[-12px] sm:w-[275px] lg:left-[-24px] lg:w-[295px]"
        initial={{ x: -340, y: 0, rotate: -4, opacity: 0, scaleX: 1, scaleY: 1 }}
        animate={
          isEntering
            ? {
                x: [-340, -210, -110, -35, 0],
                y: [0, -14, 2, -11, 0],
                rotate: [-4, 3.2, -2.8, 2.2, 0],
                opacity: 1,
                scaleX: 1,
                scaleY: 1,
              }
            : isSettling
            ? {
                x: 0,
                y: [0, 9, -2, 0],
                rotate: [0, -1.2, 0.5, 0],
                opacity: 1,
                scaleX: [1, 1.08, 0.98, 1],
                scaleY: [1, 0.9, 1.02, 1],
              }
            : isPressing
            ? {
                x: [0, 3, 0, 2, 0],
                y: [0, 5, 1, 6, 2],
                rotate: [0, 1.6, 0.2, 2.2, 1],
                opacity: 1,
                scaleX: [1, 1.04, 1.01, 1.05, 1.02],
                scaleY: [1, 0.94, 0.99, 0.93, 0.97],
              }
            : isDropping
            ? {
                x: 0,
                y: [2, -5, 0],
                rotate: [1, -1.4, 0],
                opacity: 1,
                scaleX: [1.02, 0.97, 1],
                scaleY: [0.97, 1.04, 1],
              }
            : {
                // Rests slightly tucked left like a proud artisan frame beside the golden drop
                x: -36,
                y: 0,
                rotate: -1,
                opacity: 0.94,
                scaleX: 0.92,
                scaleY: 0.92,
              }
        }
        transition={
          isEntering
            ? { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
            : isSettling
            ? { duration: 0.48, ease: "easeOut" }
            : isPressing
            ? { duration: 0.68, ease: "easeInOut" }
            : isDropping
            ? { duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }
            : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ transformOrigin: "45% 88%" }}
      >
        <svg viewBox="0 0 320 290" className="w-full drop-shadow-[0_22px_26px_rgba(39,40,32,0.22)]">
          <defs>
            {/* Aged Vagai wood vertical grain */}
            <linearGradient id="wood-body" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3D220E" />
              <stop offset="28%" stopColor="#6E411E" />
              <stop offset="56%" stopColor="#855129" />
              <stop offset="82%" stopColor="#563116" />
              <stop offset="100%" stopColor="#2F190A" />
            </linearGradient>

            <linearGradient id="wood-pestle" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4A2B13" />
              <stop offset="40%" stopColor="#9A6232" />
              <stop offset="75%" stopColor="#6D401D" />
              <stop offset="100%" stopColor="#3B200C" />
            </linearGradient>

            {/* Hammered antique brass band */}
            <linearGradient id="brass-band" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A5E14" />
              <stop offset="28%" stopColor="#E6B951" />
              <stop offset="50%" stopColor="#FFF0B2" />
              <stop offset="76%" stopColor="#C99227" />
              <stop offset="100%" stopColor="#724B0C" />
            </linearGradient>

            {/* Golden oil stream */}
            <linearGradient id="oil-stream" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2AE" />
              <stop offset="50%" stopColor="#E5A82C" />
              <stop offset="100%" stopColor="#A6670B" />
            </linearGradient>
          </defs>

          {/* Ground contact shadow under wooden base */}
          <ellipse cx="118" cy="266" rx="88" ry="12" fill="#272820" opacity="0.16" />

          {/* Falling fresh seeds dropping into mortar during entering/settling */}
          <motion.g
            animate={
              isSettling || isPressing
                ? { y: [0, 26], opacity: [1, 0], scale: [1, 0.7] }
                : { y: -16, opacity: 0 }
            }
            transition={{ duration: 0.52, ease: "easeIn" }}
          >
            {/* Groundnut kernel */}
            <ellipse cx="90" cy="82" rx="9" ry="5.5" fill="#DFAA5B" stroke="#7A4C17" strokeWidth="1.2" transform="rotate(-22 90 82)" />
            {/* Copra piece */}
            <path d="M138 72 Q150 72 152 84 Q140 86 134 78 Z" fill="#FFFDF6" stroke="#8C6738" strokeWidth="1.4" />
            {/* Sesame seeds */}
            <ellipse cx="112" cy="70" rx="4" ry="2.2" fill="#272820" />
            <ellipse cx="122" cy="76" rx="4" ry="2.2" fill="#FAF6EC" />
          </motion.g>

          {/* Rotating / Pressing Wooden Pestle (Ural Ulakkai) */}
          <motion.g
            animate={
              isPressing
                ? {
                    rotate: [-14, -4, -18, -8, -14],
                    y: [0, 12, 4, 14, 2],
                  }
                : isSettling
                ? { rotate: [-18, -11, -14], y: [0, 6, 0] }
                : { rotate: -14, y: 0 }
            }
            transition={{ duration: 0.65, ease: "easeInOut" }}
            style={{ transformOrigin: "118px 135px" }}
          >
            {/* Heavy angled pressing beam arm */}
            <rect
              x="101"
              y="18"
              width="34"
              height="122"
              rx="15"
              fill="url(#wood-pestle)"
            />
            {/* Brass collar ring on pestle */}
            <rect x="98" y="42" width="40" height="10" rx="4" fill="url(#brass-band)" />
            {/* Cute carved lotus/leaf knob at top */}
            <ellipse cx="118" cy="20" rx="16" ry="8" fill="#5D3517" />
            <circle cx="118" cy="14" r="6" fill="url(#brass-band)" />
            {/* Traditional cross-yoke handle with green mango leaf charm */}
            <rect x="52" y="45" width="90" height="12" rx="6" fill="#4D2B12" />
            <path d="M62 56 Q52 72 60 80 Q70 72 66 56 Z" fill="#234B35" />
            <path d="M72 56 Q68 68 74 74 Q82 68 77 56 Z" fill="#71824C" />
          </motion.g>

          {/* Pedestal stepped wooden plinth */}
          <rect x="38" y="236" width="160" height="24" rx="8" fill="#3A200D" />
          <rect x="50" y="222" width="136" height="18" rx="6" fill="#522F15" />

          {/* Main Carved Mara Chekku Mortar Barrel */}
          <path
            d="M46 116 C42 152 54 198 64 224 L172 224 C182 198 194 152 190 116 Z"
            fill="url(#wood-body)"
          />

          {/* Carved decorative temple-groove fluting along upper mortar */}
          <g stroke="#2B1608" strokeWidth="1.6" opacity="0.45">
            <line x1="68" y1="138" x2="72" y2="164" />
            <line x1="88" y1="138" x2="90" y2="164" />
            <line x1="108" y1="138" x2="108" y2="164" />
            <line x1="128" y1="138" x2="126" y2="164" />
            <line x1="148" y1="138" x2="144" y2="164" />
            <line x1="168" y1="138" x2="162" y2="164" />
          </g>

          {/* Top & lower hammered brass straps */}
          <path
            d="M44 128 Q118 140 192 128 L190 139 Q118 151 46 139 Z"
            fill="url(#brass-band)"
          />
          <path
            d="M54 192 Q118 202 182 192 L179 202 Q118 212 57 202 Z"
            fill="url(#brass-band)"
          />

          {/* Subtle engraved VIRUPPAM leaf medallion on front of barrel */}
          <circle cx="118" cy="168" r="16" fill="#234B35" stroke="#D6A13B" strokeWidth="2" />
          <path
            d="M118 158 c3.8 5.2 6.2 8.6 6.2 11.8 a6.2 6.2 0 0 1-12.4 0 c0-3.2 2.4-6.6 6.2-11.8z"
            fill="#D6A13B"
          />
          <path
            d="M115.4 170.2 a2.6 2.6 0 0 0 2.6 2.6"
            stroke="#FAF6EC"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
          />

          {/* Mortar top rim filled with golden crushed seeds */}
          <ellipse cx="118" cy="116" rx="74" ry="18" fill="#5E3618" stroke="#8C562C" strokeWidth="2.5" />
          <ellipse cx="118" cy="115" rx="62" ry="12" fill="#3B210E" />
          {/* Heaped seeds inside rim */}
          <ellipse cx="90" cy="114" rx="8" ry="4" fill="#DFAA5B" />
          <ellipse cx="105" cy="117" rx="9" ry="4.5" fill="#E8B96B" />
          <ellipse cx="132" cy="116" rx="8" ry="4" fill="#FFFDF6" />
          <ellipse cx="147" cy="113" rx="7" ry="3.8" fill="#D29847" />
          <ellipse cx="119" cy="119" rx="14" ry="4" fill="#D6A13B" opacity="0.65" />

          {/* Protruding Carved Wooden & Brass Oil Spout pointing RIGHT toward the Drop Anchor! */}
          <path
            d="M174 148 L266 138 C275 138 280 144 277 151 L262 158 L174 176 Z"
            fill="url(#wood-body)"
          />
          {/* Gleaming brass channel lining inside spout */}
          <path
            d="M176 151 L269 142 C275 142 276 147 271 149 L176 163 Z"
            fill="url(#brass-band)"
          />
          {/* Thin ribbon of luminous oil running down spout when pressing */}
          <motion.path
            d="M188 153 L269 145"
            stroke="#FFE680"
            strokeWidth="4.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              isPressing || isDropping
                ? { pathLength: 1, opacity: 1 }
                : isLanded
                ? { pathLength: 1, opacity: 0.45 }
                : { pathLength: 0, opacity: 0 }
            }
            transition={{ duration: 0.42 }}
          />

          {/* Swelling viscous liquid-gold drop neck forming right at spout lip! */}
          <motion.path
            d="M261 146 C261 162 252 174 267 188 C282 174 273 162 273 146 Z"
            fill="url(#oil-stream)"
            style={{ transformOrigin: "267px 146px" }}
            initial={{ scale: 0, opacity: 0 }}
            animate={
              isPressing
                ? { scale: [0, 0.55, 1.05, 1.35], opacity: 1 }
                : isDropping
                ? { scale: [1.35, 0.25, 0], opacity: [1, 0.6, 0] }
                : { scale: 0, opacity: 0 }
            }
            transition={{ duration: isPressing ? 0.64 : 0.24, ease: "easeInOut" }}
          />
        </svg>

        {/* Soft settling golden dust puffs beneath feet when it sits down! */}
        {isSettling && (
          <>
            <motion.span
              initial={{ opacity: 0.75, scale: 0.4, x: 0 }}
              animate={{ opacity: 0, scale: 1.9, x: -28 }}
              transition={{ duration: 0.5 }}
              className="absolute bottom-3 left-8 h-5 w-8 rounded-full bg-mustard-300/60 blur-[3px]"
            />
            <motion.span
              initial={{ opacity: 0.75, scale: 0.4, x: 0 }}
              animate={{ opacity: 0, scale: 1.9, x: 24 }}
              transition={{ duration: 0.5 }}
              className="absolute bottom-3 left-32 h-5 w-8 rounded-full bg-mustard-300/60 blur-[3px]"
            />
          </>
        )}
      </motion.div>

      {/* === RIGHT-CENTER GOLDEN DROP LANDING PEDESTAL & SCROLL ANCHOR === */}
      <div className="relative ml-[140px] mt-[58px] flex flex-col items-center sm:ml-[185px] sm:mt-[64px] lg:ml-[205px]">
        {/* Exact DOM anchor where the fixed traveling GoldenDropStage takes over on desktop! */}
        <div
          data-drop-anchor="hero"
          className="relative flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48"
        >
          {/* Animated falling drop during "dropping" phase (desktop) — and persistent drop on mobile/tablet! */}
          {isDropping && (
            <motion.div
              initial={{ y: -92, scaleX: 0.55, scaleY: 1.38, opacity: 0.95 }}
              animate={{
                y: [-92, 10, -8, 0],
                scaleX: [0.55, 1.24, 0.92, 1.08],
                scaleY: [1.38, 0.76, 1.09, 1.08],
                opacity: 1,
              }}
              transition={{
                duration: 0.62,
                times: [0, 0.55, 0.78, 1],
                ease: [0.34, 1.2, 0.64, 1],
              }}
              className="pointer-events-none"
            >
              <LiquidDropSvg mood="groundnut" className="h-44 w-44" />
            </motion.div>
          )}

          {/* On mobile/tablet (< 1024px), render the landed drop inline cleanly */}
          {isLanded && (
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="lg:hidden"
            >
              <LiquidDropSvg mood="groundnut" className="h-40 w-40 sm:h-44 sm:w-44" />
            </motion.div>
          )}

          {/* Splash micro-sparkles bursting the moment the drop lands */}
          {(isDropping || isLanded) && (
            <motion.div
              key={`splash-${introRunId}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ delay: 0.3, duration: 0.55 }}
              className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center"
            >
              <span className="absolute -left-1 h-2.5 w-2.5 -translate-y-4 rounded-full bg-mustard" />
              <span className="absolute right-0 h-2 w-2 -translate-y-6 rounded-full bg-mustard-300" />
              <span className="absolute left-6 h-1.5 w-1.5 -translate-y-8 rounded-full bg-cream" />
            </motion.div>
          )}
        </div>

        {/* Expanding Golden Ripple Dish underneath the hero drop */}
        <div className="relative -mt-4 flex h-12 w-48 items-center justify-center sm:w-56">
          <svg
            viewBox="0 0 220 52"
            aria-hidden="true"
            className="h-full w-full overflow-visible"
          >
            <ellipse
              cx="110"
              cy="26"
              rx="66"
              ry="14"
              fill="none"
              stroke="#D6A13B"
              strokeWidth="1.2"
              strokeOpacity={isDropping || isLanded ? "0.52" : "0"}
              className={isDropping || isLanded ? "animate-ripple origin-center" : ""}
              style={{ transformOrigin: "110px 26px" }}
            />
            <ellipse
              cx="110"
              cy="26"
              rx="48"
              ry="10"
              fill="none"
              stroke="#D6A13B"
              strokeWidth="1"
              strokeOpacity={isDropping || isLanded ? "0.4" : "0"}
              className={isDropping || isLanded ? "animate-ripple origin-center" : ""}
              style={{ transformOrigin: "110px 26px", animationDelay: "1.4s" }}
            />
            <ellipse
              cx="110"
              cy="26"
              rx="52"
              ry="9"
              fill="#D6A13B"
              fillOpacity="0.16"
            />
            <ellipse
              cx="110"
              cy="26"
              rx="28"
              ry="4.5"
              fill="#D6A13B"
              fillOpacity="0.38"
            />
          </svg>
        </div>
      </div>

      {/* Bottom floating micro-fact cards */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: isLanded ? 1 : 0, y: isLanded ? 0 : 12 }}
        transition={{ duration: 0.5 }}
        className="absolute bottom-2 left-2 rounded-2xl border border-charcoal/10 bg-white/85 px-3.5 py-2 shadow-sm backdrop-blur-sm sm:bottom-3 sm:left-4"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-olive">
          Origin
        </p>
        <p className="font-serif text-sm font-semibold text-forest">
          Vaigai Dam, Theni
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: isLanded ? 1 : 0, y: isLanded ? 0 : 12 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="absolute bottom-2 right-2 rounded-2xl border border-charcoal/10 bg-white/85 px-3.5 py-2 text-right shadow-sm backdrop-blur-sm sm:bottom-3 sm:right-4"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mustard-600">
          Purity
        </p>
        <p className="font-serif text-sm font-semibold text-forest">
          100% Unrefined
        </p>
      </motion.div>
    </div>
  );
}
