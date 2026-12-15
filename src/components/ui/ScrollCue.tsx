"use client";

import { useEffect, useState } from "react";

interface ScrollCueProps {
  /** Id of the section to scroll to, without the "#". */
  targetId: string;
  /** Extra wrapper classes, e.g. to hide the cue on small screens. */
  className?: string;
}

/** Scroll distance (px) after which the cue has done its job and fades out. */
const HIDE_AFTER = 40;

/**
 * Animated "Scroll" label with two chevrons at the bottom center of its
 * (positioned) hero section. It takes no layout space and fades out once the
 * visitor scrolls. A plain anchor, so it works without JS.
 * Animation lives in globals.css.
 */
export function ScrollCue({ targetId, className = "" }: ScrollCueProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const update = () => setHidden(window.scrollY > HIDE_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-6 z-30 transition-opacity duration-500 ease-out ${
        hidden ? "opacity-0" : "opacity-100"
      } ${className}`}
    >
      <a
        href={`#${targetId}`}
        aria-label="Scroll to next section"
        tabIndex={hidden ? -1 : undefined}
        className={`scroll-cue group absolute bottom-0 left-1/2 flex cursor-pointer flex-col items-center gap-2.5 rounded-lg p-2 text-accent transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
          hidden ? "" : "pointer-events-auto"
        }`}
      >
        <span className="scroll-cue-label text-xs font-medium uppercase tracking-[0.25em] text-text-secondary transition-colors group-hover:text-text-primary">
          Scroll
        </span>
        <div className="scroll-chev-group flex flex-col items-center gap-[3px]">
          {[0, 1].map((i) => (
            <svg
              key={i}
              className={`scroll-chev ${i === 0 ? "scroll-chev-1" : "scroll-chev-2"}`}
              width="20"
              height="10"
              viewBox="0 0 20 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 2l8 6 8-6" />
            </svg>
          ))}
        </div>
      </a>
    </div>
  );
}
