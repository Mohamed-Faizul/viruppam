"use client";

import React, { useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MoveHorizontal } from "lucide-react";
import type { OilProduct } from "@/data/products";

interface OilBottle3DProps {
  product: OilProduct;
  sizeLabel?: string;
  filled?: boolean;
  showDragHint?: boolean;
  showDropAnchor?: boolean;
  className?: string;
}

export default function OilBottle3D({
  product,
  sizeLabel = "500 ml",
  filled = true,
  showDragHint = true,
  showDropAnchor = false,
  className = "",
}: OilBottle3DProps) {
  const uid = useId().replace(/:/g, "");
  const [angle, setAngle] = useState(0); // -40 to +40 deg virtual cylinder rotation
  const dragging = useRef(false);
  const startX = useRef(0);
  const startAngle = useRef(0);

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    startX.current = e.clientX;
    startAngle.current = angle;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - startX.current;
    const next = Math.max(-42, Math.min(42, startAngle.current + dx * 0.36));
    setAngle(next);
  };

  const onPointerUp = () => {
    dragging.current = false;
  };

  const labelShift = angle * 0.62;
  const specShift = angle * 0.9;
  const labelScaleX = Math.max(0.76, Math.cos((angle * Math.PI) / 145));
  const { oilTop, oilMid, oilDeep, highlight } = product.accent;

  // Dynamic fill height (rises with a splash when the scrolling golden drop plunges in!)
  const fillY = filled ? 132 : 162;

  // Scale slightly by selected pack size for tactile feedback
  const sizeScale =
    sizeLabel === "5 L" ? 1.07 : sizeLabel === "1 L" ? 1.02 : 0.96;

  return (
    <div
      className={`relative flex flex-col items-center select-none ${className}`}
    >
      {/* Invisible DOM anchor right at the open glass bottle neck for the scrolling drop! */}
      {showDropAnchor && (
        <div
          data-drop-anchor="spotlight"
          className="pointer-events-none absolute top-[54px] left-1/2 z-20 h-10 w-10 -translate-x-1/2"
        />
      )}

      {/* Subtle ambient backlit aura matching oil hue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-8 rounded-full blur-3xl transition-colors duration-700"
        style={{ backgroundColor: product.accent.glow, opacity: 0.42 }}
      />

      <motion.div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => setAngle(0)}
        animate={{ scale: sizeScale }}
        transition={{ type: "spring", stiffness: 220, damping: 24 }}
        className="relative z-10 cursor-grab touch-pan-y active:cursor-grabbing"
        style={{
          transform: `perspective(900px) rotateY(${(angle * 0.25).toFixed(1)}deg)`,
        }}
        role="img"
        aria-label={`Interactive 3D view of ${product.name} (${sizeLabel}). Drag horizontally to rotate.`}
      >
        <svg
          viewBox="0 0 260 400"
          className="h-[340px] w-auto drop-shadow-[0_28px_36px_rgba(39,40,32,0.2)] sm:h-[400px]"
        >
          <defs>
            {/* Oil interior gradient */}
            <linearGradient
              id={`oil-fill-${uid}`}
              x1={`${20 - angle * 0.3}%`}
              y1="0%"
              x2={`${85 - angle * 0.3}%`}
              y2="100%"
            >
              <stop offset="0%" stopColor={oilMid} />
              <stop offset="28%" stopColor={oilTop} />
              <stop offset="68%" stopColor={oilMid} />
              <stop offset="100%" stopColor={oilDeep} />
            </linearGradient>

            {/* Clear glass gradient */}
            <linearGradient id={`glass-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="16%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.0" />
              <stop offset="84%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.38" />
            </linearGradient>

            {/* Natural dark wood cork */}
            <linearGradient id={`cork-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3C2311" />
              <stop offset="32%" stopColor="#7C502E" />
              <stop offset="68%" stopColor="#5D3A1F" />
              <stop offset="100%" stopColor="#2F1B0C" />
            </linearGradient>

            {/* Inner bottle body clip */}
            <clipPath id={`bottle-inner-${uid}`}>
              <path d="M98 86 L98 112 C98 122 52 132 52 172 L52 344 C52 362 66 370 86 370 L174 370 C194 370 208 362 208 344 L208 172 C208 132 162 122 162 112 L162 86 Z" />
            </clipPath>

            {/* Label area clip */}
            <clipPath id={`label-clip-${uid}`}>
              <rect x="52" y="182" width="156" height="148" rx="4" />
            </clipPath>
          </defs>

          {/* Soft golden caustic floor pool under bottle */}
          <ellipse cx="130" cy="380" rx="82" ry="12" fill="#272820" opacity="0.14" />
          <ellipse cx={142 - angle * 0.4} cy="379" rx="54" ry="8" fill={oilMid} opacity="0.28" />

          {/* Wooden Cork Stopper — lifts slightly open while waiting for the scrolling drop! */}
          <motion.g
            animate={
              showDropAnchor && !filled
                ? { y: -22, rotate: -14, x: -16 }
                : { y: 0, rotate: 0, x: 0 }
            }
            transition={{ type: "spring", stiffness: 180, damping: 16 }}
            style={{ transformOrigin: "130px 58px" }}
          >
            {/* Inner cork */}
            <path d="M104 54 L156 54 L152 84 L108 84 Z" fill="#A07549" />
            {/* Wide artisan dark teak cap */}
            <rect x="92" y="28" width="76" height="30" rx="8" fill={`url(#cork-${uid})`} />
            <ellipse cx="130" cy="30" rx="36" ry="5" fill="#8C5D37" opacity="0.55" />
            {/* Gold foil neck band */}
            <rect x="98" y="54" width="64" height="5" rx="2" fill="#D6A13B" />
          </motion.g>

          {/* Splash droplets inside neck when the golden drop dives in */}
          {showDropAnchor && filled && (
            <motion.g
              key={`burst-${product.slug}-${filled}`}
              initial={{ opacity: 0, y: -26 }}
              animate={{ opacity: [0, 0.95, 0], y: [-26, 2, -10] }}
              transition={{ duration: 0.75, ease: "easeOut" }}
            >
              <circle cx="116" cy="126" r="4" fill={oilTop} />
              <circle cx="144" cy="122" r="3" fill={highlight} />
              <circle cx="130" cy="116" r="5" fill={oilMid} />
            </motion.g>
          )}

          {/* Outer glass silhouette backing */}
          <path
            d="M94 82 L94 112 C94 124 46 134 46 174 L46 346 C46 367 62 377 84 377 L176 377 C198 377 214 367 214 346 L214 174 C214 134 166 124 166 112 L166 82 Z"
            fill="#FAF6EC"
            fillOpacity="0.24"
            stroke="#272820"
            strokeOpacity="0.18"
            strokeWidth="2"
          />

          {/* Dynamic Liquid Oil Volume inside glass */}
          <g clipPath={`url(#bottle-inner-${uid})`}>
            <motion.g
              animate={{ y: fillY }}
              transition={{ type: "spring", stiffness: 110, damping: 14 }}
            >
              {/* Oil main mass */}
              <rect
                x="40"
                y="0"
                width="180"
                height="280"
                fill={`url(#oil-fill-${uid})`}
                style={{ transition: "fill 0.55s ease" }}
              />
              {/* Animated surface meniscus wave */}
              <motion.path
                d="M40 0 Q85 -10 130 0 T220 0 L220 18 L40 18 Z"
                fill={highlight}
                opacity="0.6"
                animate={{ x: [-12, 12, -12] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              />
              <ellipse cx="130" cy="2" rx="76" ry="8" fill={oilTop} opacity="0.72" />
            </motion.g>

            {/* Warm internal backlit pillar */}
            <ellipse
              cx={130 - specShift * 0.45}
              cy="255"
              rx="42"
              ry="96"
              fill={highlight}
              opacity="0.24"
            />

            {/* Gently rising natural oil micro-bubbles */}
            <motion.circle
              cx="84"
              cy="320"
              r="3.2"
              fill="#FFFFFF"
              opacity="0.48"
              animate={{ cy: [330, 150], opacity: [0, 0.55, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.circle
              cx="176"
              cy="300"
              r="2.4"
              fill="#FFFFFF"
              opacity="0.45"
              animate={{ cy: [340, 165], opacity: [0, 0.5, 0] }}
              transition={{ duration: 5.4, repeat: Infinity, delay: 1.2, ease: "easeInOut" }}
            />
            <motion.circle
              cx="154"
              cy="345"
              r="2.8"
              fill={highlight}
              opacity="0.5"
              animate={{ cy: [350, 175], opacity: [0, 0.5, 0] }}
              transition={{ duration: 3.9, repeat: Infinity, delay: 0.6, ease: "easeInOut" }}
            />

            {/* Thick refractive glass bottom slab */}
            <path
              d="M52 350 Q130 362 208 350 L208 372 L52 372 Z"
              fill="#FFFFFF"
              opacity="0.34"
            />
          </g>

          {/* Curved Authentic Cream Linen VIRUPPAM Paper Label */}
          <g clipPath={`url(#label-clip-${uid})`}>
            <g
              transform={`translate(${130 + labelShift}, 256) scale(${labelScaleX}, 1) translate(-130, -256)`}
            >
              {/* Label cardstock */}
              <rect
                x="56"
                y="186"
                width="148"
                height="138"
                rx="4"
                fill="#FAF6EC"
                stroke="#D6A13B"
                strokeWidth="1.2"
              />
              {/* Fine inner heritage border */}
              <rect
                x="62"
                y="192"
                width="136"
                height="126"
                rx="2"
                fill="none"
                stroke="#234B35"
                strokeOpacity="0.22"
                strokeWidth="0.9"
              />
              {/* Top forest ribbon bar */}
              <rect x="62" y="192" width="136" height="22" fill="#234B35" />
              <text
                x="130"
                y="206.5"
                textAnchor="middle"
                fill="#D6A13B"
                fontSize="8"
                fontWeight="600"
                letterSpacing="2.4"
              >
                {product.methodLabel.toUpperCase()}
              </text>

              {/* Mini exact VIRUPPAM crest */}
              <circle cx="130" cy="229" r="9.5" fill="#234B35" />
              <path
                d="M130 223.2 c2.6 3.5 4.2 5.8 4.2 8 a4.2 4.2 0 0 1-8.4 0 c0-2.2 1.6-4.5 4.2-8z"
                fill="#D6A13B"
              />

              {/* Wordmark */}
              <text
                x="130"
                y="252"
                textAnchor="middle"
                fill="#234B35"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="3.2"
                style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
              >
                VIRUPPAM
              </text>

              {/* Seed title */}
              <text
                x="130"
                y="272"
                textAnchor="middle"
                fill="#272820"
                fontSize="16"
                fontStyle="italic"
                fontWeight="600"
                style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
              >
                {product.shortName}
              </text>

              {/* Tamil authentic script */}
              <text
                x="130"
                y="289"
                textAnchor="middle"
                fill="#5A6C38"
                fontSize="8.1"
                fontWeight="600"
                letterSpacing="0"
                style={{ fontFamily: "var(--font-tamil), 'Noto Sans Tamil', sans-serif" }}
              >
                {product.tamilName}
              </text>

              {/* Bottom hairline & pack size */}
              <line x1="84" y1="298" x2="176" y2="298" stroke="#D6A13B" strokeOpacity="0.55" strokeWidth="0.8" />
              <text
                x="130"
                y="310"
                textAnchor="middle"
                fill="#4A4B40"
                fontSize="7.5"
                fontWeight="600"
                letterSpacing="1.6"
              >
                THENI · {sizeLabel.toUpperCase()} · 100% PURE
              </text>

              {/* Cylindrical edge shading across label */}
              <rect
                x="56"
                y="186"
                width="20"
                height="138"
                fill="url(#glass-body-${uid})"
                opacity="0.35"
              />
            </g>
          </g>

          {/* Bottle lip flange */}
          <rect
            x="88"
            y="76"
            width="84"
            height="12"
            rx="6"
            fill="#FAF6EC"
            fillOpacity="0.82"
            stroke="#272820"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />

          {/* Shifting specular glass reflections (respond live to drag!) */}
          <path
            d={`M${66 + specShift * 0.32} 152 C${58 + specShift * 0.32} 166 ${58 + specShift * 0.32} 190 ${58 + specShift * 0.32} 348`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.52"
          />
          <path
            d={`M${79 + specShift * 0.38} 148 C${73 + specShift * 0.38} 160 ${73 + specShift * 0.38} 180 ${73 + specShift * 0.38} 340`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d={`M${196 + specShift * 0.25} 156 C${202 + specShift * 0.25} 170 ${202 + specShift * 0.25} 200 ${202 + specShift * 0.25} 342`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.35"
          />

          {/* Outer clear glass gloss overlay */}
          <path
            d="M94 82 L94 112 C94 124 46 134 46 174 L46 346 C46 367 62 377 84 377 L176 377 C198 377 214 367 214 346 L214 174 C214 134 166 124 166 112 L166 82 Z"
            fill={`url(#glass-body-${uid})`}
            pointerEvents="none"
          />
        </svg>
      </motion.div>

      {showDragHint && (
        <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-charcoal/10 bg-cream-100/90 px-3 py-1 text-[11px] font-medium text-charcoal-400 shadow-xs">
          <MoveHorizontal className="h-3.5 w-3.5 text-mustard-600" />
          Drag to rotate
          {angle !== 0 && (
            <button
              type="button"
              onClick={() => setAngle(0)}
              className="ml-1 text-forest underline underline-offset-2"
            >
              Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
