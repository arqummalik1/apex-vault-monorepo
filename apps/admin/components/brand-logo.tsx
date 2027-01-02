"use client";

import { useTheme } from "@/components/theme";

export function BrandLogo({
  variant = "lockup",
  className = "",
}: {
  variant?: "lockup" | "mark";
  className?: string;
}) {
  const { theme } = useTheme();
  const dark = theme === "dark";

  if (variant === "mark" || dark) {
    return (
      <span className={`inline-flex items-center gap-2 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={dark ? "/brand/mark-white.png" : "/brand/mark.png"}
          alt=""
          width={56}
          height={28}
          className="h-7 w-auto shrink-0"
        />
        {variant === "lockup" ? (
          <span className="text-sm font-semibold tracking-tight text-[var(--fg)]">Founderloot</span>
        ) : (
          <span className="sr-only">Founderloot</span>
        )}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/lockup.png"
      alt="Founderloot"
      width={168}
      height={42}
      className={`h-8 w-auto shrink-0 ${className}`}
    />
  );
}
