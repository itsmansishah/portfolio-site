import { useEffect, useId, useState } from "react";
import { ROLODEX } from "./content";

/* The five silhouettes the photo cuts itself into, drawn in one 200×170 box
 * so each card can sit at a different size without the frame moving. The two
 * scalloped ones are runs of arcs around an ellipse — nine lobes for the
 * cloud, four fat ones for the clover. */
export const SHAPES: Record<string, string> = {
  cloud:
    "M100 19A28.6 28.6 0 0 1 154 34.4A24.7 24.7 0 0 1 182.7 73.5A23.2 23.2 0 0 1 172.7 118A26.9 26.9 0 0 1 128.7 147A29.3 29.3 0 0 1 71.3 147A26.9 26.9 0 0 1 27.3 118A23.2 23.2 0 0 1 17.3 73.5A24.7 24.7 0 0 1 46 34.4A28.6 28.6 0 0 1 100 19Z",
  clover:
    "M146.7 41.2A43.8 43.8 0 0 1 146.7 128.8A46.7 46.7 0 0 1 53.3 128.8A43.8 43.8 0 0 1 53.3 41.2A46.7 46.7 0 0 1 146.7 41.2Z",
  egg: "M104 12C152 10 190 44 186 86C182 126 150 158 100 158C56 158 16 132 14 90C12 48 54 14 104 12Z",
  ticket:
    "M28 34H172A16 16 0 0 1 188 50V72A13 13 0 0 0 188 98V120A16 16 0 0 1 172 136H28A16 16 0 0 1 12 120V98A13 13 0 0 0 12 72V50A16 16 0 0 1 28 34Z",
  arch: "M30 70V148A10 10 0 0 0 40 158H160A10 10 0 0 0 170 148V70A70 70 0 0 0 30 70Z",
};

const EVERY = 1150;

export default function Rolodex({ className = "" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % ROLODEX.length), EVERY);
    return () => window.clearInterval(id);
  }, [held]);

  const card = ROLODEX[i];
  const path = SHAPES[card.shape] ?? SHAPES.egg;
  const clip = `rolodex-${uid}`;

  return (
    <div
      className={`relative select-none ${className}`}
      // Hovering holds the current photo, so a picture you like stops to be
      // looked at rather than sliding away.
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <svg
        // key: remounting is what replays the entry animation on every turn.
        key={i}
        viewBox="0 0 200 170"
        className="rolodex-card w-full overflow-visible"
        style={{ "--tilt": `${card.tilt}deg`, "--from": `${card.tilt + card.swing}deg` } as React.CSSProperties}
        role="img"
        aria-label={card.alt}
      >
        <defs>
          <clipPath id={clip}>
            <path d={path} />
          </clipPath>
        </defs>

        {/* The outline sits behind and a few pixels off, so it reads as a
            second copy of the shape peeking out on two sides. */}
        <path
          d={path}
          transform="translate(5.5 5.5)"
          fill="none"
          stroke="var(--color-rust)"
          strokeWidth="1.5"
        />

        <image
          href={card.src}
          x="0"
          y="0"
          width="200"
          height="170"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clip})`}
          className="[filter:grayscale(1)_contrast(1.05)]"
        />
      </svg>
    </div>
  );
}
