"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

export function HeroBackdrop() {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;

  return (
    <>
      <div className="hero-light" aria-hidden="true" data-paused={paused} />
      <div className="hero-grid" aria-hidden="true" />
      <button
        type="button"
        className="hero-motion-toggle"
        onClick={() => setPaused(value => !value)}
      >
        <Icon className="size-3" aria-hidden="true" />
        {paused ? "Resume background" : "Pause background"}
      </button>
    </>
  );
}
