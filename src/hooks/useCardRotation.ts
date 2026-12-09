"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "@/lib/gsap";

const QUERY = "(min-width: 1280px) and (prefers-reduced-motion: no-preference)";

/**
 * Shows `visibleCount` of the `.hero-card` elements inside `containerRef` and,
 * every `intervalSeconds`, cross-fades a random visible card out and the card
 * hidden longest in. Fades the card's inner element so it doesn't fight the
 * entrance and parallax tweens on the `.hero-card` itself.
 */
export function useCardRotation(
  containerRef: RefObject<HTMLElement | null>,
  visibleCount = 5,
  intervalSeconds = 4,
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();
    mm.add(QUERY, (context) => {
      const faces = Array.from(
        container.querySelectorAll<HTMLElement>(".hero-card > div"),
      );
      const visible = faces.slice(0, visibleCount);
      const hidden = faces.slice(visibleCount);
      let lastShown: HTMLElement | null = null;

      gsap.set(hidden, { opacity: 0 });

      const rotate = () => {
        const candidates = visible.filter((face) => face !== lastShown);
        const outgoing = candidates[Math.floor(Math.random() * candidates.length)];
        const incoming = hidden.shift()!;

        gsap.to(outgoing, { opacity: 0, duration: 0.9, ease: "power1.inOut" });
        gsap.to(incoming, { opacity: 1, duration: 0.9, delay: 0.45, ease: "power1.inOut" });

        visible.splice(visible.indexOf(outgoing), 1, incoming);
        hidden.push(outgoing);
        lastShown = incoming;
      };

      const timer = setInterval(() => context.add(rotate), intervalSeconds * 1000);
      return () => clearInterval(timer);
    });

    return () => mm.revert();
  }, [containerRef, visibleCount, intervalSeconds]);
}
