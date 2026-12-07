import React from "react";

interface BrandLogoProps {
  inverted?: boolean;
  showSubtext?: boolean;
  hideDrop?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * MEIMAI OILS circular heritage crest.
 * Keeps `hideDrop` so the homepage scroll-tracking Golden Drop can still dock inside it.
 * Note: To swap for an original raster logo image (e.g. `public/images/meimai-logo.png`),
 * replace `<BrandCrest />` in `BrandLogo` with `<img src="/images/meimai-logo.png" alt="Meimai Oils" className={crestSize} />`.
 */
export function BrandCrest({
  inverted = false,
  hideDrop = false,
  className = "h-9 w-9",
}: {
  inverted?: boolean;
  hideDrop?: boolean;
  className?: string;
}) {
  const leafColor = inverted ? "#71824C" : "#9BB06E";

  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <circle
        cx="20"
        cy="20"
        r="19"
        fill={inverted ? "#FAF6EC" : "#234B35"}
      />
      {/* Subtle botanical 'M' cradle leaves framing the golden oil drop */}
      <path
        d="M9.8 28.5c0-6.2 3.1-10.2 6.8-12.1-1.3 4.1-1.2 8.2.5 11.4-2.5 1.1-5.1 1.2-7.3.7z"
        fill={leafColor}
        fillOpacity={inverted ? "0.45" : "0.52"}
      />
      <path
        d="M30.2 28.5c0-6.2-3.1-10.2-6.8-12.1 1.3 4.1 1.2 8.2-.5 11.4 2.5 1.1 5.1 1.2 7.3.7z"
        fill={leafColor}
        fillOpacity={inverted ? "0.45" : "0.52"}
      />
      {!hideDrop && (
        <>
          <path
            d="M20 7.6c5.1 7.1 8.4 11.8 8.4 16.3a8.4 8.4 0 0 1-16.8 0c0-4.5 3.3-9.2 8.4-16.3z"
            fill="#D6A13B"
          />
          <path
            d="M16.5 24.6a3.5 3.5 0 0 0 3.5 3.5"
            stroke="#FAF6EC"
            strokeWidth="1.75"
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
        strokeOpacity={inverted ? "0.22" : "0.26"}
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
    size === "sm"
      ? "text-base sm:text-lg"
      : size === "lg"
      ? "text-2xl"
      : "text-lg sm:text-xl";

  return (
    <span className={`group inline-flex items-center gap-2.5 ${className}`}>
      <span className="inline-flex shrink-0 transition-transform duration-300 group-hover:scale-105">
        <BrandCrest inverted={inverted} className={crestSize} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-serif ${titleSize} font-semibold tracking-[0.14em] ${
            inverted ? "text-cream" : "text-forest"
          }`}
        >
          MEIMAI OILS
        </span>
        {showSubtext && (
          <span
            className={`mt-1 whitespace-nowrap text-[8.5px] font-medium uppercase tracking-[0.24em] transition-colors ${
              inverted
                ? "text-mustard-300"
                : "text-olive group-hover:text-mustard-600"
            }`}
          >
            Pure Traditional Oils
          </span>
        )}
      </span>
    </span>
  );
}
