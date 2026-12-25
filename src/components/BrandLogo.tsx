import React from "react";

interface BrandLogoProps {
  inverted?: boolean;
  showSubtext?: boolean;
  hideDrop?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Shared Meimai Oils mark and wordmark. */
export function BrandCrest({
  className = "h-9 w-9",
}: {
  inverted?: boolean;
  hideDrop?: boolean;
  className?: string;
}) {
  return (
    <img
      src="/images/meimai-icon.png"
      alt=""
      aria-hidden="true"
      className={`${className} object-contain`}
    />
  );
}

export default function BrandLogo({
  showSubtext = true,
  size = "md",
  className = "",
}: BrandLogoProps) {
  const imageWidth = size === "sm" ? "w-[150px]" : size === "lg" ? "w-[280px]" : "w-[220px]";
  return (
    <span className={`inline-flex items-center ${className}`}>
      <img
        src="/images/meimai-logo.png"
        alt={showSubtext ? "MEIMAI OILS — Aroma in every drop" : "MEIMAI OILS"}
        className={`${imageWidth} h-auto max-w-full object-contain`}
      />
    </span>
  );
}
