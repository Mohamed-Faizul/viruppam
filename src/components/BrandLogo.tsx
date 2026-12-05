import React from "react";

interface BrandLogoProps {
  inverted?: boolean;
  showSubtext?: boolean;
  hideDrop?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandCrest({
  inverted = false,
  hideDrop = false,
  className = "h-9 w-9",
}: {
  inverted?: boolean;
  hideDrop?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <circle
        cx="20"
        cy="20"
        r="19"
        fill={inverted ? "#FAF6EC" : "#234B35"}
      />
      {!hideDrop && (
        <>
          <path
            d="M20 8c5.5 7.5 9 12.4 9 17a9 9 0 0 1-18 0c0-4.6 3.5-9.5 9-17z"
            fill="#D6A13B"
          />
          <path
            d="M16.2 25.5a3.8 3.8 0 0 0 3.8 3.8"
            stroke="#FAF6EC"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      <circle
        cx="20"
        cy="20"
        r="17.2"
        fill="none"
        stroke={inverted ? "#234B35" : "#FAF6EC"}
        strokeOpacity={inverted ? "0.22" : "0.25"}
        strokeWidth="0.8"
      />
    </svg>
  );
}

export default function BrandLogo({
  inverted = false,
  showSubtext = true,
  size = "md",
  className = "",
}: BrandLogoProps) {
  const crestSize =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-9 w-9";
  const titleSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <span className={`group inline-flex items-center gap-2.5 ${className}`}>
      <span className="inline-flex transition-transform duration-300 group-hover:scale-105">
        <BrandCrest inverted={inverted} className={crestSize} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif ${titleSize} font-semibold tracking-[0.18em] ${
            inverted ? "text-cream" : "text-forest"
          }`}
        >
          VIRUPPAM
        </span>
        {showSubtext && (
          <span
            className={`mt-1 text-[9px] font-medium uppercase tracking-[0.3em] transition-colors ${
              inverted
                ? "text-mustard-300"
                : "text-olive group-hover:text-mustard-600"
            }`}
          >
            Cold Pressed Oils
          </span>
        )}
      </span>
    </span>
  );
}
