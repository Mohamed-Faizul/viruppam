"use client";

import React, { useId } from "react";
import type { DropMood } from "./DropAnchorContext";

interface LiquidDropSvgProps {
  mood?: DropMood;
  glintX?: number; // -1 to 1
  glintY?: number; // -1 to 1
  showSeeds?: boolean;
  showChekkuRing?: boolean;
  showSunRays?: boolean;
  showClothWeave?: boolean;
  showSeal?: boolean;
  className?: string;
}

const PALETTES: Record<
  DropMood,
  {
    top: string;
    mid: string;
    deep: string;
    core: string;
    rim: string;
    shadow: string;
  }
> = {
  groundnut: {
    top: "#FFF1A8",
    mid: "#E5AA2E",
    deep: "#9E620A",
    core: "#FFD75E",
    rim: "#FFF8D6",
    shadow: "rgba(185, 133, 34, 0.42)",
  },
  coconut: {
    top: "#FFFFFF",
    mid: "#F4EBD1",
    deep: "#CBB888",
    core: "#FFFDF6",
    rim: "#FFFFFF",
    shadow: "rgba(182, 165, 120, 0.36)",
  },
  sesame: {
    top: "#F6BE6E",
    mid: "#C46B1B",
    deep: "#6B2E05",
    core: "#E48D2F",
    rim: "#FFE6C2",
    shadow: "rgba(156, 84, 18, 0.45)",
  },
  chekku: {
    top: "#FCE694",
    mid: "#D6A13B",
    deep: "#7B4B0D",
    core: "#F0BE4F",
    rim: "#FAF6EC",
    shadow: "rgba(35, 75, 53, 0.32)",
  },
};

export default function LiquidDropSvg({
  mood = "groundnut",
  glintX = 0,
  glintY = 0,
  showSeeds = false,
  showChekkuRing = false,
  showSunRays = false,
  showClothWeave = false,
  showSeal = false,
  className = "h-36 w-36",
}: LiquidDropSvgProps) {
  const uid = useId().replace(/:/g, "");
  const pal = PALETTES[mood];

  const gx = glintX * 7;
  const gy = glintY * 6;

  return (
    <svg
      viewBox="-24 -24 208 228"
      className={className}
      aria-hidden="true"
      style={{
        filter: `drop-shadow(0 22px 28px ${pal.shadow})`,
        overflow: "visible",
      }}
    >
      <defs>
        {/* Main glossy 3D radial oil fill */}
        <radialGradient
          id={`drop-body-${uid}`}
          cx={`${36 + gx * 0.6}%`}
          cy={`${32 + gy * 0.6}%`}
          r="72%"
          fx={`${32 + gx * 0.8}%`}
          fy={`${28 + gy * 0.8}%`}
        >
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="38%" stopColor={pal.core} />
          <stop offset="76%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.deep} />
        </radialGradient>

        {/* Internal warm caustic bounce light at bottom */}
        <radialGradient
          id={`drop-caustic-${uid}`}
          cx="52%"
          cy="78%"
          r="46%"
        >
          <stop offset="0%" stopColor={pal.rim} stopOpacity="0.88" />
          <stop offset="55%" stopColor={pal.top} stopOpacity="0.35" />
          <stop offset="100%" stopColor={pal.mid} stopOpacity="0" />
        </radialGradient>

        {/* Top specular glass shine */}
        <linearGradient
          id={`drop-shine-${uid}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Rim light stroke */}
        <linearGradient
          id={`drop-rim-${uid}`}
          x1="20%"
          y1="0%"
          x2="80%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
          <stop offset="50%" stopColor={pal.mid} stopOpacity="0.25" />
          <stop offset="100%" stopColor={pal.rim} stopOpacity="0.72" />
        </linearGradient>

        {/* Clip for drop interior */}
        <clipPath id={`drop-clip-${uid}`}>
          <path d="M80 8 C86 18 136 74 136 116 C136 148 111 172 80 172 C49 172 24 148 24 116 C24 74 74 18 80 8 Z" />
        </clipPath>

        {/* Soft outer aura */}
        <radialGradient id={`drop-aura-${uid}`} cx="50%" cy="56%" r="50%">
          <stop offset="0%" stopColor={pal.core} stopOpacity="0.42" />
          <stop offset="100%" stopColor={pal.core} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft luminous golden halo */}
      <circle cx="80" cy="108" r="78" fill={`url(#drop-aura-${uid})`} />

      {/* Stage effect: Sun rays (Preparation stage) */}
      {showSunRays && (
        <g
          className="origin-center animate-slow-spin"
          style={{ transformOrigin: "80px 104px" }}
          opacity="0.72"
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="80"
              y1="6"
              x2="80"
              y2="-12"
              stroke="#D6A13B"
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={`rotate(${i * 30} 80 104)`}
            />
          ))}
        </g>
      )}

      {/* Stage effect: Rotating wooden mara chekku ring */}
      {showChekkuRing && (
        <g
          className="animate-slow-spin"
          style={{ transformOrigin: "80px 106px" }}
        >
          <circle
            cx="80"
            cy="106"
            r="84"
            fill="none"
            stroke="#5A3718"
            strokeWidth="3.5"
            strokeDasharray="16 10"
            strokeOpacity="0.55"
          />
          <circle
            cx="80"
            cy="106"
            r="75"
            fill="none"
            stroke="#D6A13B"
            strokeWidth="1.4"
            strokeOpacity="0.7"
          />
          <circle cx="80" cy="22" r="5" fill="#234B35" />
          <circle cx="80" cy="190" r="5" fill="#D6A13B" />
        </g>
      )}

      {/* Stage effect: Fine muslin cloth weave */}
      {showClothWeave && (
        <g opacity="0.55">
          <path
            d="M4 52 Q80 76 156 52"
            fill="none"
            stroke="#FAF6EC"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M8 52 Q80 74 152 52"
            fill="none"
            stroke="#CBB888"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
        </g>
      )}

      {/* Subtle orbiting natural seeds when active in Story */}
      {showSeeds && (
        <g>
          {mood === "coconut" && (
            <>
              <ellipse
                cx="14"
                cy="98"
                rx="9"
                ry="5"
                fill="#FFFFFF"
                stroke="#CBB888"
                strokeWidth="1.5"
                transform="rotate(-24 14 98)"
              />
              <ellipse
                cx="148"
                cy="128"
                rx="7.5"
                ry="4"
                fill="#FAF6EC"
                stroke="#CBB888"
                strokeWidth="1.5"
                transform="rotate(28 148 128)"
              />
              <circle cx="144" cy="70" r="4" fill="#FFFFFF" opacity="0.85" />
            </>
          )}
          {mood === "groundnut" && (
            <>
              <ellipse
                cx="12"
                cy="112"
                rx="9"
                ry="5.5"
                fill="#D49A52"
                stroke="#8F5C1E"
                strokeWidth="1.2"
                transform="rotate(-32 12 112)"
              />
              <ellipse
                cx="149"
                cy="92"
                rx="8"
                ry="5"
                fill="#E3B16B"
                stroke="#8F5C1E"
                strokeWidth="1.2"
                transform="rotate(22 149 92)"
              />
              <circle cx="24" cy="64" r="3.8" fill="#FCE07B" opacity="0.9" />
            </>
          )}
          {mood === "sesame" && (
            <>
              <ellipse cx="14" cy="100" rx="4.5" ry="2.4" fill="#272820" transform="rotate(-30 14 100)" />
              <ellipse cx="22" cy="126" rx="4.2" ry="2.2" fill="#FAF6EC" stroke="#B98522" strokeWidth="0.8" transform="rotate(15 22 126)" />
              <ellipse cx="146" cy="106" rx="4.5" ry="2.4" fill="#272820" transform="rotate(40 146 106)" />
              <ellipse cx="140" cy="78" rx="4.2" ry="2.2" fill="#FAF6EC" stroke="#B98522" strokeWidth="0.8" transform="rotate(-20 140 78)" />
              <ellipse cx="136" cy="138" rx="4" ry="2" fill="#4A3219" transform="rotate(10 136 138)" />
            </>
          )}
        </g>
      )}

      {/* Main Sculpted Teardrop Body */}
      <path
        d="M80 8 C86 18 136 74 136 116 C136 148 111 172 80 172 C49 172 24 148 24 116 C24 74 74 18 80 8 Z"
        fill={`url(#drop-body-${uid})`}
        stroke={`url(#drop-rim-${uid})`}
        strokeWidth="2.2"
        style={{ transition: "fill 0.55s ease" }}
      />

      {/* Clipped interior refraction layers */}
      <g clipPath={`url(#drop-clip-${uid})`}>
        {/* Bottom golden caustic pool */}
        <ellipse
          cx={82 - gx * 0.9}
          cy={146 - gy * 0.5}
          rx="42"
          ry="24"
          fill={`url(#drop-caustic-${uid})`}
        />

        {/* Deep right crescent depth */}
        <path
          d="M118 68 C134 98 134 140 100 164 C122 146 120 102 106 72 Z"
          fill={pal.deep}
          opacity="0.34"
        />

        {/* Suspended tiny micro air-bubbles inside the pure oil */}
        <circle cx={64 + gx * 0.4} cy={134 + gy * 0.3} r="3.4" fill="#FFFFFF" opacity="0.48" />
        <circle cx={72 + gx * 0.3} cy={146 + gy * 0.2} r="1.9" fill="#FFFFFF" opacity="0.58" />
        <circle cx={102 - gx * 0.3} cy={112 + gy * 0.4} r="2.3" fill={pal.rim} opacity="0.5" />

        {/* Subtle primary curved glass highlight (matches VIRUPPAM logo motif!) */}
        <path
          d={`M${54 + gx} ${64 + gy} C${40 + gx} ${86 + gy} ${34 + gx} ${108 + gy} ${41 + gx} ${128 + gy} C${44 + gx} ${106 + gy} ${50 + gx} ${84 + gy} ${64 + gx} ${66 + gy} Z`}
          fill={`url(#drop-shine-${uid})`}
        />

        {/* Crisp upper specular pill */}
        <ellipse
          cx={61 + gx * 1.1}
          cy={55 + gy * 1.1}
          rx="6.5"
          ry="14"
          transform={`rotate(24 ${61 + gx * 1.1} ${55 + gy * 1.1})`}
          fill="#FFFFFF"
          opacity="0.88"
        />

        {/* Signature VIRUPPAM lower-left inner crescent arc */}
        <path
          d="M52 126 A28 28 0 0 0 80 154"
          fill="none"
          stroke="#FAF6EC"
          strokeWidth="5.2"
          strokeLinecap="round"
          opacity="0.82"
        />
      </g>

      {/* Top tip tiny sparkle diamond */}
      <path
        d={`M${80 + gx * 0.4} ${14 + gy * 0.3} L${83 + gx * 0.4} ${21 + gy * 0.3} L${80 + gx * 0.4} ${25 + gy * 0.3} L${77 + gx * 0.4} ${21 + gy * 0.3} Z`}
        fill="#FFFFFF"
        opacity="0.7"
      />

      {/* Packaging Stage: Forest Green freshness seal badge */}
      {showSeal && (
        <g transform="translate(114, 134)">
          <circle cx="0" cy="0" r="22" fill="#234B35" stroke="#FAF6EC" strokeWidth="3" />
          <path
            d="M-7 0 L-2 5 L8 -6"
            fill="none"
            stroke="#D6A13B"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}
