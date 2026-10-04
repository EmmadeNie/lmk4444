import { useEffect, useRef } from "react";

/**
 * Writes the element's scroll position to a CSS variable on it: -1 as it enters from
 * below, 0 when centred in the viewport, 1 as it leaves above. Drives parallax effects.
 * Does nothing when the visitor prefers reduced motion.
 */
export function useScrollProgress<T extends HTMLElement>(variable: string) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty(variable, Math.max(-1, Math.min(1, -progress)).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [variable]);

  return ref;
}
