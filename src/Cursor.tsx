import { useEffect, useRef } from "react";

/** Anything worth a click, so the dot can answer to it. */
const LIVE = 'a,button,summary,label,input,select,textarea,[role="button"]';

/**
 * A dot that stands in for the pointer.
 *
 * It is white and blended on difference, which reads as black on the paper
 * and flips to light over the dark bands — one dot that stays visible
 * everywhere. Over anything clickable it drops the blending and goes green.
 *
 * Only where there is a pointer to replace: a touchscreen keeps its own.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("dotted");

    // Off-screen until the pointer first moves, so it never flashes at 0,0.
    let x = -100;
    let y = -100;
    let dx = x;
    let dy = y;
    let frame = 0;

    const move = (e: PointerEvent) => {
      if (x < -50) {
        // First sighting: start under the pointer rather than slide in.
        dx = e.clientX;
        dy = e.clientY;
        el.dataset.on = "true";
      }
      x = e.clientX;
      y = e.clientY;
      const hit = e.target instanceof Element ? e.target.closest(LIVE) : null;
      el.dataset.live = hit ? "true" : "false";
    };

    const leave = () => {
      el.dataset.on = "false";
    };
    const enter = () => {
      if (x > -50) el.dataset.on = "true";
    };

    const tick = () => {
      // A little behind the pointer, so it follows rather than sticks. None
      // of that where motion is unwelcome.
      const ease = still ? 1 : 0.22;
      dx += (x - dx) * ease;
      dy += (y - dy) * ease;
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
      root.classList.remove("dotted");
    };
  }, []);

  return <div ref={ref} className="dot" aria-hidden="true" />;
}
