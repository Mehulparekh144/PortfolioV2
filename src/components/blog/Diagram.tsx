"use client";

import { useState } from "react";

interface DiagramProps {
  name: string;
  height: string;
  alt: string;
  caption: string;
}

export function Diagram({ name, height, alt, caption }: DiagramProps) {
  const [paused, setPaused] = useState(false);

  return (
    <figure>
      <p className="md:hidden !mb-0 text-xs text-terminal-muted">scroll →</p>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Diagram">
        {/* The SVG animates itself; its #still target hides the moving parts. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="!my-4 h-auto w-[760px] max-w-none md:w-full"
          src={`/blog/${name}.svg${paused ? "#still" : ""}`}
          width={760}
          height={Number(height)}
          alt={alt}
        />
      </div>
      <figcaption className="flex items-start justify-between gap-4">
        <span>{caption}</span>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="shrink-0 px-2 py-1 -my-1 hover:text-retro transition-colors motion-reduce:hidden"
        >
          {paused ? "play" : "pause"}
          <span className="sr-only"> animation</span>
        </button>
      </figcaption>
    </figure>
  );
}
