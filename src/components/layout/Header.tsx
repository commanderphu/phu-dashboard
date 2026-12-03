// src/components/layout/Header.tsx
import { useMemo } from "react";

export function Header() {
  // Dynamischer Untertitel
  const vibes = useMemo(
    () => [
      "clean • nerdy • private vibe",
      "code • chill • caffeine",
      "homelab • zen • focus",
      "data • beats • peace",
    ],
    []
  );
  const vibe = useMemo(
    () => vibes[Math.floor(Math.random() * vibes.length)],
    [vibes]
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-3">
        {/* === Branding: PhuOS-Wortmarke (Brand Kit v1) === */}
        <h1 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <img src="/favicon.svg" alt="" aria-hidden="true" className="h-7 w-7" />
          <span>
            Phu<span className="text-ok">OS</span>
          </span>
        </h1>
        <p className="font-mono text-xs text-muted">[ BOOT ] {vibe}</p>
      </div>
    </header>
  );
}
