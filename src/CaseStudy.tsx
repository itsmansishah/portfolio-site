import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  CASE_STUDIES,
  CONTACT,
  type CaseStudy as CaseStudyType,
  type Decision as DecisionType,
  type FactCard,
  type Gallery as GalleryType,
  type Compare as CompareType,
  type Iteration as IterationType,
  type Phone as PhoneType,
  type Panel as PanelType,
  type Preview as PreviewType,
  type Reflection as ReflectionType,
  type Progression as ProgressionType,
  type Section as SectionType,
  type Step as StepType,
  type Swatch as SwatchType,
  type Timeline as TimelineType,
  type Shot as ShotType,
} from "./content";
import { LABEL, LazyClip, Link, delay } from "./ui";

const WRAP = "mx-auto w-full max-w-[1100px] px-[var(--gutter)]";
const HEADING =
  "font-sans text-section font-semibold leading-[1.15] tracking-[-0.01em]";
// Measures cap the line length, and words wrap whole rather than hyphenating.
const COPY =
  "font-mono text-body leading-relaxed hyphens-none [overflow-wrap:normal]";
const MEASURE = "max-w-[70ch]";
const MEASURE_TIGHT = "max-w-[50ch]"; // the narrative copy
// A fixed measure, so a heading and the paragraph under it break at the same
// width: `ch` would scale with each one's own type size and pull them apart.
const MEASURE_WIDE = "max-w-[34.2rem]";
// Wider again: a band whose exhibit runs full width still wants its copy to
// stop short of the page edge.
const MEASURE_BAND = "max-w-[44rem]";
// One step under HEADING, for the h3s inside a section.
const SUBHEADING =
  "font-sans text-[calc(var(--text-body)*1.6)] font-semibold leading-[1.2] tracking-[-0.01em]";
// Static class names, so Tailwind can see every column count it has to build.
const CARD_COLS: Record<number, string> = {
  1: "dt:grid-cols-1",
  2: "dt:grid-cols-2",
  3: "dt:grid-cols-3",
};

/** A mock. Until the export lands it holds its space as a labelled frame, so
 *  dropping the real image in never moves the layout. */
function Shot({
  shot,
  ratio = "aspect-[16/10]",
  dark = false,
}: {
  shot: ShotType;
  ratio?: string;
  dark?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  // A caption turns the mock into a figure. Nothing else sets one, so shots
  // without a caption come out exactly as they did before.
  const wrap = (content: React.ReactNode) =>
    shot.caption ? (
      <figure className="m-0">
        {content}
        <figcaption
          className={`${COPY} mt-3 text-[calc(var(--text-body)*0.92)] ${
            dark ? "text-paper/55" : "text-ink/55"
          }`}
        >
          {shot.caption}
        </figcaption>
      </figure>
    ) : (
      content
    );

  if (shot.src && !failed) {
    const outline =
      shot.frame === "outline"
        ? "rounded-md border border-ink/15 bg-ink/[0.03] p-1.5"
        : "";

    // A recording is a shot like any other: it takes the same frames and the
    // same layouts, and falls back to the labelled placeholder if the browser
    // can't decode it. LazyClip holds it until it's scrolled to.
    const img = /\.(mp4|webm|mov)$/i.test(shot.src) ? (
      <LazyClip
        src={shot.src}
        title={shot.label}
        className={`w-full rounded-xl ${
          dark ? "border border-paper/15" : "border border-ink/12"
        } ${outline}`}
        onError={() => setFailed(true)}
      />
    ) : (
      <img
        src={shot.src}
        alt={shot.label}
        className={`w-full ${outline}`}
        onError={() => setFailed(true)}
      />
    );

    if (shot.frame === "card") {
      // The gradient edge and glow live in CSS so the mock can sit straight on
      // the dark band, the way the design has it.
      return wrap(
        <div>
          <div className="rounded-[18px] bg-[linear-gradient(135deg,#34d399,#38bdf8,#6d28d9)] p-[2px] shadow-[0_0_90px_-12px_rgba(96,165,250,0.65)]">
            <div className="rounded-[16px] bg-white px-5 py-4 dt:px-7 dt:py-6">
              {img}
            </div>
          </div>
          {/* Built here rather than exported: Figma bakes the page colour in
              behind it, which shows as a pale square on the dark band. */}
          {shot.fab && <AssistButton />}
        </div>,
      );
    }

    return wrap(img);
  }

  return wrap(
    <div
      className={`flex ${ratio} w-full items-center justify-center rounded-xl border ${
        dark ? "border-paper/15 bg-paper/5" : "border-ink/15 bg-ink/[0.04]"
      }`}
    >
      <span className={`${LABEL} ${dark ? "text-paper/40" : "text-ink/35"}`}>
        [ {shot.label} ]
      </span>
    </div>,
  );
}

/** The Assist button, which rolls in from the left of the band once it comes
 *  into view. */
function AssistButton() {
  const ref = useRef<HTMLSpanElement>(null);
  const [played, setPlayed] = useState(false);

  // How far it has to travel, and how many turns that is at its size. Measured
  // rather than hard-coded, since the band runs the full width of the window.
  // It starts half a button past the band's right edge, so it rolls in from
  // off-screen rather than popping into view.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || played) return;

    const measure = () => {
      // Clear the offset first so the rect reads the resting position.
      el.style.setProperty("--roll-x", "0px");
      const band = el.closest("section");
      if (!band) return;

      const rect = el.getBoundingClientRect();
      const distance =
        band.getBoundingClientRect().right - rect.left + rect.width / 2;
      el.style.setProperty("--roll-x", `${Math.round(distance)}px`);
      el.style.setProperty(
        "--roll-deg",
        `${Math.round((distance / (Math.PI * rect.width)) * 360)}deg`,
      );
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [played]);

  useEffect(() => {
    const el = ref.current;
    if (!el || played) return;

    // Watch the card, not the button: the button waits off-screen, so it
    // never intersects the viewport and would never start.
    const card = el.previousElementSibling ?? el.parentElement ?? el;
    const band = el.closest("section");

    // Desktop fires as the card's top crosses 60% of the way down the screen,
    // so the roll is already underway when the card lands mid-screen.
    const wide = window.matchMedia(
      "(min-width: 1100px), (min-width: 768px) and (any-pointer: fine)",
    ).matches;

    // On a phone it waits for the whole band. Where the band is taller than
    // the screen it can never be 100% visible, so the bar becomes "as much of
    // it as the screen can hold" — otherwise the roll would never fire.
    const bandHeight = band?.getBoundingClientRect().height ?? 0;
    const fullyInView = bandHeight
      ? Math.min(0.95, (window.innerHeight / bandHeight) * 0.9)
      : 0.8;

    const target = wide ? card : (band ?? card);
    const options: IntersectionObserverInit = wide
      ? { rootMargin: "0px 0px -40% 0px" }
      : { threshold: fullyInView };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setPlayed(true);
        io.disconnect();
      }
    }, options);
    io.observe(target);
    return () => io.disconnect();
  }, [played]);

  return (
    // The wrapper carries the travel and the glow; the inner span does the
    // turning, so the glow rolls along without rotating.
    <span
      ref={ref}
      data-played={played}
      className="assist-roll ml-auto mt-[18px] block aspect-square w-[17%] rounded-full shadow-[0_10px_30px_-8px_rgba(59,110,245,0.7)]"
    >
      <span className="assist-spin grid h-full w-full place-items-center rounded-full bg-[linear-gradient(135deg,#18a0fb_0%,#3b6ef5_45%,#6d28d9_100%)]">
        <img src="/sparkle.svg" alt="" className="w-[46%]" />
      </span>
    </span>
  );
}

/** A phone screen in its device frame. Like `Shot`, it holds its space as a
 *  labelled frame until the export lands, so nothing moves when it arrives. */
function PhoneShot({
  phone,
  dark = false,
}: {
  phone: PhoneType;
  dark?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const frame = `overflow-hidden rounded-[1.4rem] border ${
    dark ? "border-paper/20 bg-paper/5" : "border-ink/12 bg-ink/[0.04]"
  } shadow-[0_28px_56px_-32px_rgba(16,16,16,0.55)] dt:rounded-[1.75rem]`;
  // Inline, not a class: Tailwind only builds the class names it can see in
  // the source, and this one comes from the content.
  const shape = {
    aspectRatio: phone.ratio ?? "390 / 844",
    // Beats the frame's own radius, so the clip follows the device's curve
    // and no background shows past it at the corners.
    ...(phone.corner ? { borderRadius: phone.corner } : {}),
  };
  const fill = "block h-full w-full object-cover object-top";

  if (phone.src && !failed) {
    const clip = /\.(mp4|webm)$/.test(phone.src);
    // A mockup recorded with empty space around the device: blow the source
    // up and slide it, so the frame holds the device and nothing else.
    const t = phone.trim;
    const media = t
      ? {
          className: "absolute max-w-none",
          style: {
            width: `${100 / t.w}%`,
            height: `${100 / t.h}%`,
            left: `${(-t.x / t.w) * 100}%`,
            top: `${(-t.y / t.h) * 100}%`,
          },
        }
      : { className: fill, style: undefined };

    return (
      <div className={`${frame} relative`} style={shape}>
        {clip ? (
          <LazyClip
            src={phone.src}
            title={phone.label}
            onError={() => setFailed(true)}
            className={media.className}
            style={media.style}
          />
        ) : (
          <img
            src={phone.src}
            alt={phone.label}
            onError={() => setFailed(true)}
            // Anchored to the top: a phone screen's header is the part that
            // identifies it, so that is the part a tight crop should keep.
            className={media.className}
            style={media.style}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`${frame} flex items-center justify-center px-2 text-center`}
      style={shape}
    >
      <span className={`${LABEL} ${dark ? "text-paper/40" : "text-ink/35"}`}>
        {phone.label}
      </span>
    </div>
  );
}

/** A row of phone screens, sized so two or three still read on a phone. */
function Phones({
  phones,
  dark = false,
  feature = false,
  className = "",
}: {
  phones: PhoneType[];
  dark?: boolean;
  /** Sets the middle screen a step larger, as the hero mock has it. */
  feature?: boolean;
  className?: string;
}) {
  const middle = (phones.length - 1) / 2;

  return (
    <div
      className={`flex items-end justify-center gap-[max(0.6rem,2.4vw)] dt:gap-4 ${className}`}
    >
      {phones.map((phone, i) => {
        // The featured screen grows a step faster than its neighbours, so it
        // stays the taller one at any width, the way the mock has it. The
        // caps only bite once the row has more room than it needs.
        const size =
          feature && i === middle
            ? "flex-[1.12] max-w-[16rem]"
            : feature
              ? "flex-1 max-w-[14.3rem]"
              : phones.length === 1
                ? "flex-1 max-w-[15rem]"
                : "flex-1 max-w-[13rem]";

        return (
          <figure
            key={`${phone.label}-${i}`}
            className={`m-0 min-w-0 ${size}`}
          >
            <PhoneShot phone={phone} dark={dark} />
            {phone.caption && (
              <figcaption
                className={`${COPY} mt-3 ${dark ? "text-paper/55" : "text-ink/50"}`}
              >
                {phone.caption}
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}

/** One screen explored three ways. Three across on a desktop; on a phone it
 *  becomes a snapping track, with arrows, since three won't fit. */
function Gallery({ gallery }: { gallery: GalleryType }) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={
        gallery.title ? `${gallery.label}: ${gallery.title}` : gallery.label
      }
      className="mt-[max(2.5rem,10vw)] flex snap-x snap-mandatory gap-[max(0.9rem,3.6vw)] overflow-x-auto pb-5 [scroll-padding-left:8.5rem] dt:mt-14 dt:gap-6 dt:overflow-visible dt:pb-0"
    >
      {/* Sticky, so the direction stays named while its screens scroll past.
          The fade keeps a slide from colliding with the name under it. */}
      <div className="sticky left-0 z-10 w-[8.5rem] shrink-0 bg-[linear-gradient(90deg,var(--color-paper)_calc(100%-1rem),transparent)] pr-4 dt:w-[13rem] dt:bg-none dt:pr-0">
        <p className={`${LABEL} text-ink/40`}>{gallery.label}</p>
        {gallery.title && (
          <p className="mt-2 font-serif text-[calc(var(--text-body)*1.6)] leading-tight tracking-[-0.01em] dt:text-[1.75rem]">
            {gallery.title}
          </p>
        )}
        {gallery.body && (
          <p
            // A step down on a phone, where the column is only so wide.
            className={`${COPY} mt-2.5 text-[max(10px,2.8vw)] text-ink/50 dt:text-body`}
          >
            {gallery.body}
          </p>
        )}
      </div>

      {gallery.phones.map((phone) => (
        <figure
          key={phone.label}
          className="m-0 w-[9.75rem] shrink-0 snap-start dt:w-[12rem]"
        >
          <PhoneShot phone={phone} />
          {phone.caption && (
            <figcaption className={`${COPY} mt-3 text-ink/50`}>
              {phone.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

/** Claims up front, the reasoning behind each folded away until the reader
 *  goes looking for it.
 *
 *  Three ways in, because there are three kinds of reader: a pointer hovers,
 *  a keyboard tabs, a thumb taps. Nothing persists past the gesture that
 *  opened it: a pointer leaving closes the card, and a second tap closes it
 *  again. The section's resting state is every card shut.
 *
 *  The body is always in the DOM. This is a disclosure, not a lazy load:
 *  a screen reader, a search engine and the browser's own find all still
 *  reach the text while it's folded. */
function RevealCards({
  cards,
  cols,
}: {
  cards: NonNullable<SectionType["cards"]>;
  cols: string;
}) {
  const [shown, setShown] = useState<number | null>(null);

  return (
    // items-start, so opening one card doesn't stretch the three beside it.
    <ul
      className={`mt-6 grid list-none items-start gap-3 p-0 dt:mt-8 ${cols} dt:gap-4`}
    >
      {cards.map((card, i) => {
        const open = shown === i;
        return (
          <li key={card.title}>
            <button
              type="button"
              aria-expanded={open}
              onPointerDown={(e) => {
                // A tap is the only way in on a touch screen, so it toggles.
                // A mouse already opened the card on its way in — clicking
                // it then would only shut what the reader just reached for.
                if (e.pointerType !== "mouse") setShown(shown === i ? null : i);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setShown(i);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setShown(null);
              }}
              onFocus={() => setShown(i)}
              onBlur={() => setShown(null)}
              className="w-full cursor-pointer rounded-xl bg-ink/[0.045] px-5 py-5 text-left transition-colors hover:bg-ink/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9] motion-reduce:transition-none"
            >
              {card.num && (
                <p className={`${LABEL} text-[#6d28d9]`}>{card.num}</p>
              )}

              <span className="flex items-start justify-between gap-3">
                <span
                  className={`font-serif text-[calc(var(--text-body)*1.45)] leading-snug tracking-[-0.01em] ${
                    card.num ? "mt-3" : ""
                  }`}
                >
                  {card.title}
                </span>

                {/* The one hint that there's more here. */}
                <span
                  aria-hidden="true"
                  className={`mt-3 shrink-0 text-ink/35 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                    open ? "rotate-45" : ""
                  }`}
                >
                  +
                </span>
              </span>

              {/* 0fr to 1fr animates to the content's own height, so nothing
                  has to guess at a max-height that will one day be wrong. */}
              <span
                className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                  open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <span className="overflow-hidden">
                  <span className={`${COPY} mt-3 block text-ink/60`}>
                    {card.body}
                  </span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Two things and what each can do. Built as a real table because that is
 *  what it is, and because the row where the lower tier wins only reads as
 *  absurd when you can run your eye down the column and see the gap. */
function Compare({ compare }: { compare: CompareType }) {
  // Always a white card, light band or dark: it has to read as an exhibit
  // you stop at, not as more of the running text around it.
  const line = "border-ink/12";
  const quiet = "text-ink/45";
  const yes = "text-[#6d28d9]";

  return (
    <figure className="m-0 mt-8 max-w-[42rem] rounded-[20px] bg-white px-5 py-4 shadow-[0_8px_8px_rgba(0,0,0,0.06),0_24px_35px_rgba(0,0,0,0.08)] dt:mt-10 dt:px-8 dt:py-6">
      <table className="w-full border-collapse text-left text-ink">
        <caption className="sr-only">
          {compare.columns[0]} compared with {compare.columns[1]}
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              className={`${LABEL} ${quiet} border-b ${line} pb-3 font-medium`}
            >
              Capability
            </th>
            {compare.columns.map((col) => (
              <th
                key={col}
                scope="col"
                className={`${LABEL} ${quiet} w-[22%] border-b ${line} pb-3 text-center font-medium`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {compare.rows.map((row) => {
            const tell = row.label === compare.tell;
            return (
              <tr key={row.label}>
                <th
                  scope="row"
                  className={`${COPY} border-b ${line} py-3.5 pr-4 font-normal ${
                    tell ? "" : "text-ink/65"
                  }`}
                >
                  {row.label}
                </th>
                {[row.a, row.b].map((on, i) => (
                  <td
                    key={compare.columns[i]}
                    className={`${COPY} border-b ${line} py-3.5 text-center ${
                      on ? yes : quiet
                    }`}
                  >
                    <span aria-hidden="true">{on ? "\u2713" : "\u2014"}</span>
                    <span className="sr-only">{on ? "yes" : "no"}</span>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </figure>
  );
}

/** The run of passes at a screen. Small frames in a row, each with the thing
 *  that pass got wrong under it, and the one that shipped picked out in ink.
 *  Two across on a phone, since five would be thumbnails. */
function Iterations({ iterations }: { iterations: IterationType[] }) {
  return (
    <ol className="mt-8 grid list-none grid-cols-2 gap-5 p-0 dt:mt-11 dt:grid-cols-5 dt:gap-5">
      {iterations.map((step) => (
        <li key={step.num}>
          <p className={`${LABEL} ${step.final ? "text-ink" : "text-ink/45"}`}>
            {step.num}
          </p>
          <div className="mt-3">
            <Shot
              shot={{ src: step.src, label: step.label }}
              ratio="aspect-[3/4]"
            />
          </div>
          {step.caption && (
            <p
              className={`${COPY} mt-3 text-[calc(var(--text-body)*0.92)] ${
                step.final ? "text-ink" : "text-ink/60"
              }`}
            >
              {step.caption}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

function Palette({ palette }: { palette: SwatchType[] }) {
  return (
    <div className="mt-6 grid grid-cols-3 gap-[max(0.6rem,2.4vw)] dt:mt-8 dt:grid-cols-6 dt:gap-4">
      {palette.map((swatch) => (
        <div key={swatch.hex}>
          <div
            className="h-[max(3.25rem,13vw)] rounded-lg border border-ink/10 dt:h-16"
            style={{ background: swatch.hex }}
          />
          <p className={`${LABEL} mt-2.5 text-ink/70`}>{swatch.name}</p>
          <p className={`${LABEL} mt-1 text-ink/35`}>{swatch.hex}</p>
        </div>
      ))}
    </div>
  );
}

/** One lettered decision: problem, decision, why, with the screens beside it.
 *  They alternate sides down the page, the way the mockup has them. */
function DecisionBlock({
  decision,
  flip,
}: {
  decision: DecisionType;
  flip: boolean;
}) {
  return (
    <div className="grid items-center gap-8 dt:grid-cols-2 dt:gap-14">
      <div className={`min-w-0 ${flip ? "dt:order-last" : ""}`}>
        {decision.phones && <Phones phones={decision.phones} />}
      </div>

      <div>
        <p className="font-serif text-[calc(var(--text-body)*1.6)] leading-none text-ink/35">
          {decision.letter}
        </p>
        <h3 className={`${SUBHEADING} mt-2`}>{decision.title}</h3>

        <div className="mt-6 space-y-5">
          {decision.rows.map((row) => (
            <div key={row.label}>
              <p className={`${LABEL} text-ink/40`}>{row.label}</p>
              <p className={`${COPY} ${MEASURE_TIGHT} mt-1.5 text-ink/75`}>
                {row.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The Bingo palette, used inside the drawn panels below so they read as that
 *  product rather than as this site. */
const BINGO = { go: "#7DBDB7", make: "#F0B3C4", move: "#CBD28B" };

/** The PRD panel's priority tags, in Bingo's own colours. */
const PRIORITY: Record<string, string> = {
  P1: BINGO.move, // green
  P2: BINGO.make, // pink
  P3: BINGO.go, // blue
};

/** A prioritised backlog, drawn rather than written: a tag and the greyed
 *  lines of a user story. */
const STORIES: { p: keyof typeof PRIORITY; lines: string[] }[] = [
  { p: "P1", lines: ["100%", "68%"] },
  { p: "P1", lines: ["92%", "54%"] },
  { p: "P1", lines: ["100%", "74%"] },
  { p: "P1", lines: ["86%"] },
  { p: "P2", lines: ["96%", "60%"] },
  { p: "P2", lines: ["100%", "48%"] },
  { p: "P2", lines: ["82%"] },
  { p: "P3", lines: ["94%", "66%"] },
  { p: "P3", lines: ["100%", "52%"] },
  { p: "P3", lines: ["78%"] },
];

/** A skeleton line inside a drawn panel. */
function Bar({ w, ink = false }: { w: string; ink?: boolean }) {
  return (
    <div
      className={`mt-[6px] h-[6px] rounded-full ${ink ? "bg-ink/80" : "bg-ink/12"}`}
      style={{ width: w }}
    />
  );
}

/** One panel of the abstract-to-concrete run. Only the last is a screenshot;
 *  the rest are drawn, so the row never waits on an export. */
function StepPanel({ step }: { step: StepType }) {
  if (step.kind === "phone" && step.phone) {
    return <PhoneShot phone={step.phone} />;
  }

  const shell =
    "aspect-[390/844] w-full overflow-hidden rounded-[1.4rem] dt:rounded-[1.75rem]";

  if (step.kind === "quote") {
    return (
      <div
        className={`${shell} flex items-center justify-center border-2 border-dashed border-ink/20 px-[max(0.75rem,3vw)] text-center dt:px-5`}
      >
        <p className="font-serif text-[calc(var(--text-body)*1.5)] italic leading-tight text-ink/55">
          {step.quote}
        </p>
      </div>
    );
  }

  const card = `${shell} border border-ink/12 bg-white px-[max(0.7rem,2.8vw)] py-[max(0.8rem,3.2vw)] shadow-[0_28px_56px_-34px_rgba(16,16,16,0.45)] dt:px-4 dt:py-4`;

  // The PRD: a heading over a prioritised list of user stories, tagged P1
  // to P3 in the product's own colours.
  if (step.kind === "doc") {
    return (
      <div className={`${card} flex flex-col`} aria-hidden="true">
        <p className="font-mono text-[max(6.5px,1.7vw)] font-medium tracking-[0.16em] text-ink/45 uppercase dt:text-[8px]">
          User stories
        </p>
        <div className="mt-[max(0.75rem,3vw)] flex flex-1 flex-col justify-between dt:mt-4">
          {STORIES.map((story, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <span
                className="shrink-0 rounded-[3px] px-1 py-px font-mono text-[max(7px,1.8vw)] font-medium leading-[1.4] dt:text-[8px]"
                style={{ background: PRIORITY[story.p] }}
              >
                {story.p}
              </span>
              <span className="min-w-0 flex-1 pt-[4px]">
                {story.lines.map((w, j) => (
                  <div
                    key={j}
                    className={`h-[5px] rounded-full bg-ink/12 ${j ? "mt-[5px]" : ""}`}
                    style={{ width: w }}
                  />
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // The structure: the 5\u00d75 card with its free space, over the launch tabs.
  return (
    <div className={`${card} flex flex-col`} aria-hidden="true">
      <Bar w="50%" ink />
      <div className="mt-4 grid grid-cols-5 gap-[3px]">
        {Array.from({ length: 25 }, (_, i) => (
          <div
            key={i}
            className={`aspect-square rounded-[3px] ${
              i === 12 ? "bg-ink/20" : "bg-ink/[0.07]"
            }`}
          />
        ))}
      </div>
      <div className="mt-auto flex gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[8px] flex-1 rounded-full bg-ink/12" />
        ))}
      </div>
    </div>
  );
}

/** The run itself: a scale from one end to the other, then the panels. */
function ProgressionRow({ progression }: { progression: ProgressionType }) {
  return (
    <div className="mt-[max(2rem,8vw)] dt:mt-10">
      <div className="flex items-center gap-3.5">
        <span className={`${LABEL} shrink-0 text-ink/40`}>
          {progression.from}
        </span>
        <span
          aria-hidden="true"
          className="h-[2px] flex-1 rounded-full bg-[linear-gradient(90deg,rgba(16,16,16,0.12),rgba(16,16,16,0.85))]"
        />
        <span className={`${LABEL} shrink-0`}>{progression.to}</span>
      </div>

      {/* Two across on a phone: four would leave each panel too narrow to
          read as a screen. */}
      <div className="mt-[max(1.5rem,6vw)] grid grid-cols-2 gap-[max(1rem,4vw)] dt:mt-7 dt:grid-cols-4 dt:gap-5">
        {progression.steps.map((step) => (
          <div key={step.num}>
            <StepPanel step={step} />
            <p className={`${LABEL} mt-4 text-ink/40`}>{step.num}</p>
            <p className="mt-1.5 font-serif text-[calc(var(--text-body)*1.45)] leading-snug tracking-[-0.01em]">
              {step.title}
            </p>
            <p className={`${COPY} mt-1 text-ink/55`}>{step.caption}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The white options panel on the dark band. */
function Panel({ panel }: { panel: PanelType }) {
  return (
    // Same gradient edge and glow as the mocks on Describe to Design.
    <div className="rounded-[18px] bg-[linear-gradient(135deg,#34d399,#38bdf8,#6d28d9)] p-[2px] shadow-[0_0_90px_-12px_rgba(96,165,250,0.65)]">
      <div className="rounded-[16px] bg-white px-6 py-6 text-ink dt:px-8 dt:py-7">
        <h3 className="font-serif text-[calc(var(--text-body)*1.65)] leading-snug tracking-[-0.01em]">
          {panel.title}
        </h3>
        {panel.subtitle && (
          <p className={`${COPY} mt-2 text-ink/60`}>{panel.subtitle}</p>
        )}

        <dl className="mt-5">
          {panel.rows.map((row) => (
            <div
              key={row.title}
              className="border-b border-ink/10 pb-4 pt-4 first:pt-0"
            >
              <dt className="font-mono text-body font-medium">{row.title}</dt>
              <dd className={`${COPY} mt-1 text-ink/60`}>{row.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function Card({ card }: { card: FactCard }) {
  return (
    <div className="rounded-xl bg-ink/[0.045] pb-[max(18px,4.8vw)] pl-[max(18px,4.8vw)] pr-[max(16px,4.27vw)] pt-[max(18px,4.8vw)] dt:p-5">
      <p className={`${LABEL} text-ink/40`}>{card.label}</p>

      {card.headline && (
        // Sized off the label step rather than with LABEL, so the two
        // font-size utilities can't fight over which one wins.
        <p className="mt-3 font-mono text-[calc(var(--text-label)*1.9)] font-medium uppercase leading-snug tracking-[0.06em]">
          {card.headline}
        </p>
      )}
      {card.meta && <p className={`${LABEL} mt-2 text-ink/40`}>{card.meta}</p>}

      {card.body && (
        <p className={`${COPY} mt-3 text-ink/70`}>
          {card.body}
          {card.emphasis && (
            <strong className="font-medium text-ink">{card.emphasis}</strong>
          )}
        </p>
      )}

      {card.items && (
        <ul className={`${COPY} mt-3 space-y-1 text-ink/70`}>
          {card.items.map((item) => (
            <li key={item} className="flex gap-2.5">
              {/* A drawn dot rather than the mid-dot glyph, which all but
                  disappears at this size. */}
              <span
                aria-hidden="true"
                className="mt-[0.5em] size-[5px] shrink-0 rounded-full bg-ink/55"
              />
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The mocked data table for the live-preview beat. */
function PreviewTable({ preview }: { preview: PreviewType }) {
  return (
    <div className="rounded-2xl border border-ink/15 bg-white px-5 py-5 shadow-[0_24px_60px_-40px_rgba(16,16,16,0.5)] dt:px-6 dt:py-6">
      <p className={`${LABEL} text-ink/35`}>{preview.label}</p>

      {/* Four columns of mono can't fit a phone, so the table scrolls inside
          the card rather than stretching the page. */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[26rem] border-collapse text-left font-mono text-[0.8em]">
          <thead>
            <tr className="text-ink/45">
              {preview.columns.map((column) => (
                <th
                  key={column}
                  className="border-b border-ink/10 pb-2 pr-3 font-normal"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.rows.map((row) => (
              <tr key={row.join()} className="text-ink/75">
                {row.map((cell) => (
                  <td key={cell} className="border-b border-ink/10 py-2 pr-3">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {preview.chip && (
        <p
          className={`${LABEL} mt-4 inline-block max-w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-full border border-ink/15 px-3 py-1.5 text-ink/55`}
        >
          {preview.chip}
        </p>
      )}
    </div>
  );
}

/** The options panel as it appears on the paper background. */
function MethodCard({ panel }: { panel: PanelType }) {
  return (
    <div className="rounded-2xl border border-ink/15 bg-white px-6 py-8 text-center shadow-[0_24px_60px_-45px_rgba(16,16,16,0.6)] dt:px-10 dt:py-10">
      <h3 className="font-serif text-[calc(var(--text-body)*1.65)] leading-snug tracking-[-0.01em]">
        {panel.title}
      </h3>
      {panel.subtitle && (
        <p className={`${COPY} mt-2 text-ink/55`}>{panel.subtitle}</p>
      )}

      <div className="mt-6 grid gap-3 text-left dt:grid-cols-3">
        {panel.rows.map((row) => (
          <div key={row.title} className="rounded-xl bg-ink/[0.045] px-4 py-4">
            <p className="font-mono text-body font-medium">{row.title}</p>
            <p className={`${COPY} mt-1.5 text-ink/55`}>{row.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({
  section,
  lead = false,
}: {
  section: SectionType;
  lead?: boolean;
}) {
  const wide = section.layout === "wide";
  // Separate top and bottom rather than `py`, so the lead section's extra
  // headroom after the dark band can't collide with the shared rhythm.
  const pad = `${
    lead ? "pt-[max(5rem,16vw)] dt:pt-32" : "pt-[max(3.5rem,11vw)] dt:pt-24"
  } pb-[max(3.5rem,11vw)] dt:pb-24`;
  const kicker = section.kicker ? (
    <p className={`${LABEL} mb-3 text-[#6d28d9]`}>{section.kicker}</p>
  ) : null;
  // A section that runs the full width can carry the full measure; only the
  // two-column beats need the tighter one.
  const fullWidth = !!(
    wide ||
    section.layout === "text" ||
    section.compare ||
    section.iterations?.length ||
    section.cards?.length ||
    section.palette ||
    section.progression ||
    section.galleries?.length ||
    section.decisions?.length
  );
  const heading = (
    // Set to the same measure as the copy under it, so a long heading and a
    // long paragraph break on the same line.
    <h2 className={`${HEADING} ${fullWidth ? MEASURE_WIDE : ""}`}>
      {section.title}
    </h2>
  );
  const body = section.body?.length ? (
    <div className="space-y-3">
      {section.body.map((para) => (
        <p
          key={para.slice(0, 24)}
          className={`${COPY} ${fullWidth ? MEASURE_WIDE : MEASURE_TIGHT} text-ink/70`}
        >
          {para}
        </p>
      ))}
    </div>
  ) : null;
  // Numbered off the band, the way the summary band counts its own list:
  // here the run is a count of things, not a set of beats.
  const numbered = section.list?.length ? (
    <ol
      className={`${COPY} ${fullWidth ? MEASURE_WIDE : MEASURE_TIGHT} mt-5 space-y-3 p-0 text-ink/70`}
    >
      {section.list.map((item, i) => (
        <li key={item} className="flex gap-3">
          <span className="shrink-0 text-ink/40">{i + 1}.</span>
          {item}
        </li>
      ))}
    </ol>
  ) : null;
  const note = section.note ? (
    <p className={`${COPY} ${MEASURE} mt-6 text-ink/55 dt:mt-8`}>
      {section.note}
    </p>
  ) : null;
  // The line that should land hardest — full ink, against the body's 70%.
  const emphasis = section.emphasis ? (
    <p
      className={`${COPY} ${fullWidth ? MEASURE_WIDE : MEASURE_TIGHT} mt-5 text-ink`}
    >
      {section.emphasis}
    </p>
  ) : null;
  // An off-site link opens in its own tab and says so with the arrow.
  const ctaExternal = /^https?:/.test(section.cta?.url ?? "");
  const cta = section.cta ? (
    <a
      href={section.cta.url}
      {...(ctaExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${LABEL} mt-[max(2rem,8vw)] inline-flex items-center gap-2 rounded-full bg-ink px-[max(1.5rem,6vw)] py-[max(0.85rem,3.4vw)] text-paper transition hover:opacity-80 dt:mt-10 dt:px-7 dt:py-4`}
    >
      {section.cta.label}{" "}
      <span aria-hidden="true">{ctaExternal ? "\u2197" : "\u2192"}</span>
    </a>
  ) : null;

  // The dark band: a beat set apart from the paper, full bleed.
  if (section.layout === "band") {
    // A dense landscape exhibit — a chart — is worth nothing at half the page,
    // so it asks for the full width and the copy runs underneath it. Every
    // other band keeps its mock beside the copy.
    const exhibit =
      !section.phones && (!!section.shot?.wide || !!section.compare);

    const bandHead = (
      <>
        {section.kicker && (
          <p className={`${LABEL} text-spark`}>{section.kicker}</p>
        )}
        <h2 className={`${HEADING} mt-4`}>{section.title}</h2>
      </>
    );

    const bandBody = (
      <>
        {section.body?.map((para) => (
          <p
            key={para.slice(0, 24)}
            className={`${COPY} ${exhibit ? "" : MEASURE_TIGHT} mt-4 text-paper/65`}
          >
            {para}
          </p>
        ))}

        {section.emphasis && (
          <p
            className={`${COPY} ${exhibit ? "" : MEASURE_TIGHT} mt-5 text-paper`}
          >
            {section.emphasis}
          </p>
        )}

        {section.list && (
          <ul className={`${COPY} mt-5 space-y-2 text-paper`}>
            {section.list.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[0.6em] size-[5px] shrink-0 rounded-full bg-spark"
                />
                {item}
              </li>
            ))}
          </ul>
        )}

        {section.cta && (
          // Same off-site handling as the light sections’ button.
          <a
            href={section.cta.url}
            {...(ctaExternal
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className={`${LABEL} mt-[max(1.75rem,7vw)] inline-flex items-center gap-2 rounded-full bg-paper px-[max(1.5rem,6vw)] py-[max(0.85rem,3.4vw)] text-ink transition hover:opacity-80 dt:mt-8 dt:px-7 dt:py-4`}
          >
            {section.cta.label}{" "}
            <span aria-hidden="true">{ctaExternal ? "↗" : "→"}</span>
          </a>
        )}
      </>
    );

    const band = `scroll-mt-20 bg-[linear-gradient(180deg,#23333f_0%,#151e25_45%,#06080b_100%)] py-[max(3rem,12vw)] text-paper dt:py-24 ${
      // Leading the page, it needs the air the fact cards used to get.
      lead ? "mt-[max(3rem,10vw)] dt:mt-20" : ""
    }`;

    // Headline states the conflict, the chart shows how it was settled, the
    // copy under them explains how we got there.
    if (exhibit) {
      return (
        <section id={section.id} className={band}>
          <div className={WRAP}>
            <div className={MEASURE_BAND}>{bandHead}</div>
            <div className="mt-[max(2.5rem,10vw)] dt:mt-12">
              {section.compare ? (
                <Compare compare={section.compare} />
              ) : (
                <Shot shot={section.shot!} dark />
              )}
            </div>
            <div className="mt-[max(2.5rem,10vw)] dt:mt-14">{bandBody}</div>
          </div>
        </section>
      );
    }

    return (
      <section id={section.id} className={band}>
        <div
          className={`${WRAP} grid items-center gap-[max(2.5rem,10vw)] dt:grid-cols-2 dt:gap-14`}
        >
          <div>
            {bandHead}
            {bandBody}
          </div>
          {section.phones ? (
            <Phones phones={section.phones} dark />
          ) : (
            section.shot && (
              <div className="min-w-0">
                <Shot shot={section.shot} dark />
              </div>
            )
          )}
        </div>
      </section>
    );
  }

  // A beat that is only words. Run as one column, so the copy doesn't sit in
  // the right half of a grid with an empty left half.
  if (section.layout === "text") {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {body && <div className="mt-4">{body}</div>}

        {numbered}

        {emphasis}
        {note}
      </section>
    );
  }

  if (section.compare) {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {body && <div className="mt-4">{body}</div>}
        <Compare compare={section.compare} />
        {emphasis}
        {note}
      </section>
    );
  }

  // The run of passes at a screen.
  if (section.iterations?.length) {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {body && <div className="mt-4">{body}</div>}
        <Iterations iterations={section.iterations} />
        {emphasis}
        {note}
      </section>
    );
  }

  // Lettered decisions, alternating down the page.
  if (section.decisions?.length) {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {body && <div className="mt-4">{body}</div>}
        <div className="mt-[max(3rem,12vw)] space-y-[max(4rem,16vw)] dt:mt-20 dt:space-y-24">
          {section.decisions.map((decision, i) => (
            <DecisionBlock
              key={decision.letter}
              decision={decision}
              flip={i % 2 === 1}
            />
          ))}
        </div>
      </section>
    );
  }

  // One screen, explored three ways, a row per screen.
  if (section.galleries?.length) {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {body && <div className="mt-4">{body}</div>}
        {section.galleries.map((gallery) => (
          <Gallery key={gallery.label} gallery={gallery} />
        ))}
        {cta}
        {note}
      </section>
    );
  }

  // The abstract-to-concrete run.
  if (section.progression) {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {body && <div className="mt-4">{body}</div>}
        <ProgressionRow progression={section.progression} />
        {cta}
        {note}
      </section>
    );
  }

  // A heading over a swatch row, a set of cards, or both.
  if (section.cards?.length || section.palette) {
    const count = section.cards?.length ?? 0;
    const cols = CARD_COLS[count] ?? "dt:grid-cols-4";

    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {body && <div className="mt-4">{body}</div>}

        {section.cards?.length && section.reveal ? (
          <RevealCards cards={section.cards} cols={cols} />
        ) : null}

        {section.cards?.length && !section.reveal ? (
          <div className={`mt-6 grid gap-3 dt:mt-8 ${cols} dt:gap-4`}>
            {section.cards.map((card) => (
              <div
                key={card.title}
                className="rounded-xl bg-ink/[0.045] px-5 py-5"
              >
                {card.num && (
                  <p className={`${LABEL} text-[#6d28d9]`}>{card.num}</p>
                )}
                <p
                  className={`font-serif text-[calc(var(--text-body)*1.45)] leading-snug tracking-[-0.01em] ${
                    card.num ? "mt-3" : ""
                  }`}
                >
                  {card.title}
                </p>
                <p className={`${COPY} mt-3 text-ink/60`}>{card.body}</p>
              </div>
            ))}
          </div>
        ) : null}

        {section.palette && <Palette palette={section.palette} />}

        {emphasis}
        {cta}
        {note}
      </section>
    );
  }

  // A centred heading over the entry-point panel.
  if (section.panel) {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {kicker}
        {heading}
        {section.subtitle && (
          <p className={`${COPY} mt-3 text-ink/60`}>{section.subtitle}</p>
        )}
        <div className="mt-6 dt:mt-8">
          <MethodCard panel={section.panel} />
        </div>
      </section>
    );
  }

  if (wide) {
    // Phone: heading, mock, then the copy — the picture carries the point and
    // the paragraph reads as its caption. Desktop keeps copy above the mock.
    return (
      <section
        id={section.id}
        className={`${WRAP} ${pad} rise scroll-mt-20 flex flex-col text-center`}
      >
        <div className={`mx-auto ${MEASURE}`}>
          {kicker}
          {heading}
        </div>
        {section.shot && (
          <div className="order-2 mt-8 dt:order-3 dt:mt-12">
            <Shot shot={section.shot} ratio="aspect-[16/9]" />
          </div>
        )}
        {body && (
          <div
            className={`order-3 mx-auto mt-8 ${MEASURE} [&_p]:mx-auto dt:order-2 dt:mt-4`}
          >
            {body}
          </div>
        )}
      </section>
    );
  }

  const shotLeft = section.layout === "shot-left";

  // On a phone the mock normally leads, but a mock that means nothing until
  // you've been told what it is should come after the heading. Three blocks
  // stacked on a phone; on a wide screen the heading and the copy stack in
  // one column while the mock spans both rows beside them.
  if (section.headingFirst) {
    return (
      <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
        {/* auto then 1fr, with the text aligned to the top of its row: left
            to share the rows evenly, the mock's height would push the copy
            away from the heading it belongs under. */}
        <div className="dt:grid dt:grid-cols-2 dt:grid-rows-[auto_1fr] dt:items-start dt:gap-x-14">
          <div className="dt:col-start-1 dt:row-start-1">
            {kicker}
            {heading}
          </div>

          <div
            className={`mt-6 min-w-0 dt:row-span-2 dt:row-start-1 dt:mt-0 dt:self-center ${
              shotLeft ? "dt:col-start-1" : "dt:col-start-2"
            }`}
          >
            {section.preview ? (
              <PreviewTable preview={section.preview} />
            ) : section.phones ? (
              <Phones phones={section.phones} />
            ) : (
              section.shot && <Shot shot={section.shot} />
            )}
          </div>

          <div className="mt-6 dt:col-start-1 dt:row-start-2 dt:mt-4">
            {body}
            {numbered}
            {emphasis}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={section.id} className={`${WRAP} ${pad} rise scroll-mt-20`}>
      <div className="grid items-center gap-8 dt:grid-cols-2 dt:gap-14">
        {/* The mock leads on a phone either way — a picture reads faster than
            a heading when the column is this narrow. min-w-0 keeps a grid item
            from stretching to its content, which the preview table would. */}
        <div className={`min-w-0 ${shotLeft ? "" : "dt:order-last"}`}>
          {section.preview ? (
            <PreviewTable preview={section.preview} />
          ) : section.phones ? (
            <Phones phones={section.phones} />
          ) : (
            section.shot && <Shot shot={section.shot} />
          )}
        </div>
        <div>
          {kicker}
          {heading}
          <div className="mt-4">{body}</div>
          {numbered}
          {emphasis}
        </div>
      </div>
    </section>
  );
}

/** The dark band of where the work stands, as a run of dated steps. */
function TimelineBand({ timeline }: { timeline: TimelineType }) {
  return (
    <section className="bg-[linear-gradient(180deg,#23333f_0%,#151e25_45%,#06080b_100%)] py-[max(3rem,12vw)] text-paper dt:py-24">
      <div className={WRAP}>
        <p className={`${LABEL} text-spark`}>{timeline.kicker}</p>
        <h2 className={`${HEADING} mt-4`}>{timeline.title}</h2>

        <ol className="mt-8 grid gap-6 dt:mt-10 dt:grid-cols-5 dt:gap-5">
          {timeline.steps.map((step) => (
            <li key={step.title} className="border-t border-spark/60 pt-4">
              <p className={`${LABEL} text-paper/50`}>{step.when}</p>
              <p className="mt-2 font-serif text-[calc(var(--text-body)*1.45)] leading-snug">
                {step.title}
              </p>
              <p className={`${COPY} mt-2 text-paper/60`}>{step.body}</p>
            </li>
          ))}
        </ol>

        {timeline.video && (
          <LazyClip
            src={timeline.video}
            title={timeline.title}
            className="mt-[max(2rem,8vw)] aspect-[16/9] w-full rounded-xl border border-white/15 object-cover dt:mt-14"
          />
        )}
      </div>
    </section>
  );
}

/** Closing notes on what the work taught. */
function ReflectionBlock({ reflection }: { reflection: ReflectionType }) {
  return (
    <section className={`${WRAP} rise py-[max(3.5rem,11vw)] dt:py-24`}>
      <p className={`${LABEL} text-[#6d28d9]`}>{reflection.kicker}</p>
      <h2 className={`${HEADING} mt-4`}>{reflection.title}</h2>

      {/* A list rather than a third row of cards, so the close reads
          differently from the handoff section above it. */}
      <ol className="mt-[max(1.75rem,7vw)] dt:mt-10">
        {reflection.cards.map((card) => (
          <li
            key={card.title}
            className="border-t border-ink/12 py-[max(1.25rem,5vw)] last:border-b dt:grid dt:grid-cols-12 dt:gap-10 dt:py-8"
          >
            <div className="dt:col-span-5">
              {card.label && (
                <p className={`${LABEL} text-[#6d28d9]`}>{card.label}</p>
              )}
              <p
                className={`font-serif text-[calc(var(--text-body)*1.7)] leading-snug tracking-[-0.01em] dt:text-[1.75rem] ${
                  card.label ? "mt-2" : ""
                }`}
              >
                {card.title}
              </p>
            </div>
            <p className={`${COPY} mt-3 text-ink/60 dt:col-span-7 dt:mt-0`}>
              {card.body}
            </p>
          </li>
        ))}
      </ol>

      {reflection.note && (
        <p
          className={`${COPY} ${MEASURE} mt-[max(2.5rem,10vw)] text-ink/55 dt:mt-12`}
        >
          {reflection.note}
        </p>
      )}
    </section>
  );
}

/** The ask: opens a note requesting the deck for this project. Only on the
 *  studies that can't show the whole thing here. */
/** The route to the full case study: a link where it lives somewhere else,
 *  an ask by email where it can't be shown at all. */
function FullStudyLink({
  study,
  variant = "pill",
  className = "",
  style,
}: {
  study: CaseStudyType;
  variant?: "pill" | "link";
  className?: string;
  style?: CSSProperties;
}) {
  const chrome =
    variant === "pill"
      ? "rounded-full bg-accent px-[max(1.75rem,7vw)] py-[max(0.9rem,3.5vw)] text-ink hover:brightness-95 dt:px-9 dt:py-4"
      : "border-b border-ink pb-1 pt-3 hover:opacity-60";

  const away = !!study.fullUrl;

  return (
    <a
      href={
        study.fullUrl ??
        `mailto:${CONTACT.email}?subject=${encodeURIComponent(
          `Request to see the ${study.title} case study`,
        )}`
      }
      {...(away ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${LABEL} inline-flex items-center gap-2 transition ${chrome} ${className}`}
      style={style}
    >
      {away ? "View the full case study" : "Request the full case study"}{" "}
      <span aria-hidden="true">{away ? "\u2197" : "\u2192"}</span>
    </a>
  );
}

/** Bottom-of-page step: the neighbouring case study, or home. */
function StepLink({
  to,
  label,
  title,
  align,
}: {
  to: string;
  label: string;
  title: string;
  align: "left" | "right";
}) {
  return (
    <Link
      to={to}
      className={`py-2 hover:opacity-60 ${align === "right" ? "text-right" : ""}`}
    >
      <span className={`${LABEL} block text-ink/40`}>{label}</span>
      <span className="mt-2 block font-serif text-[clamp(1.25rem,5vw,2.75rem)] leading-tight tracking-[-0.02em] dt:text-[clamp(1.25rem,5vw,1.75rem)]">
        {title}
      </span>
    </Link>
  );
}

export default function CaseStudy({ study }: { study: CaseStudyType }) {
  const i = CASE_STUDIES.findIndex((s) => s.slug === study.slug);
  const prev = i > 0 ? CASE_STUDIES[i - 1] : null;
  const next =
    i > -1 && i < CASE_STUDIES.length - 1 ? CASE_STUDIES[i + 1] : null;

  return (
    <article className="pb-[max(3rem,10vw)] dt:pb-16">
      {/* With screens to show, the opening copy and the screens sit side by
          side, the way the mock has them; without, it is just the copy. */}
      <header className={`${WRAP} pt-[max(1rem,4vw)] dt:pt-10`}>
        <div
          className={
            study.hero?.phones
              ? "grid items-center gap-[max(2.5rem,10vw)] dt:grid-cols-12 dt:gap-12"
              : ""
          }
        >
          <div className={study.hero?.phones ? "dt:col-span-6" : ""}>
            {study.hero?.kicker && (
              <p className={`${LABEL} rise mb-4 text-ink/40`} style={delay(40)}>
                {study.hero.kicker}
              </p>
            )}

            <h1
              className="rise font-serif text-case leading-[0.98] tracking-[-0.035em]"
              style={delay(60)}
            >
              {study.title}
            </h1>
            <p
              className={`${COPY} ${MEASURE} rise mt-3 text-ink/60`}
              style={delay(140)}
            >
              {study.subtitle}
            </p>

            {study.intro && (
              <p
                className={`${COPY} ${MEASURE} rise mt-4 text-ink/70`}
                style={delay(180)}
              >
                {study.intro}
              </p>
            )}

            {study.hero?.cta && (
              <a
                href={study.hero.cta.url}
                {...(/^https?:/.test(study.hero.cta.url)
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className={`${LABEL} rise mt-[max(1.75rem,7vw)] inline-flex items-center gap-2 rounded-full bg-ink px-[max(1.5rem,6vw)] py-[max(0.85rem,3.4vw)] text-paper transition hover:opacity-80 dt:mt-8 dt:px-7 dt:py-4`}
                style={delay(220)}
              >
                {study.hero.cta.label}{" "}
                <span aria-hidden="true">
                  {/^https?:/.test(study.hero.cta.url) ? "\u2197" : "\u2193"}
                </span>
              </a>
            )}

            {(study.request || study.fullUrl) && (
              <FullStudyLink
                study={study}
                variant="link"
                className="rise mt-2"
                style={delay(220)}
              />
            )}
          </div>

          {study.hero?.phones && (
            <Phones
              phones={study.hero.phones}
              feature
              className="rise dt:col-span-6"
            />
          )}
        </div>
      </header>

      <div
        // Proportional like the rest of the phone layout, so the air holds up
        // when a phone renders the page on a wider canvas.
        className={`${WRAP} rise mt-[max(34px,9vw)] grid gap-[max(14px,3.7vw)] dt:mt-10 dt:grid-cols-4 dt:gap-4`}
        style={delay(200)}
      >
        {study.cards.map((card) => (
          <Card key={card.label} card={card} />
        ))}
      </div>

      {/* Full-bleed dark band: the one-paragraph version of the project.
          Where the header's intro already carries that paragraph, the band
          drops to one centred column and is purely the screens. */}
      {study.summary && (
        <section className="mt-[max(3rem,10vw)] bg-[linear-gradient(180deg,#23333f_0%,#151e25_45%,#06080b_100%)] py-[max(3rem,12vw)] text-paper dt:mt-20 dt:py-24">
          <div
            className={`${WRAP} grid items-center gap-[max(2.5rem,10vw)] ${
              study.summary.body
                ? "dt:grid-cols-2 dt:gap-14"
                : "justify-items-center text-center"
            }`}
          >
            <div className={study.summary.body ? "" : "contents"}>
              {study.summary.kicker && (
                <p
                  className={`${LABEL} text-spark ${
                    study.summary.body ? "mb-5" : ""
                  }`}
                >
                  {study.summary.kicker}
                </p>
              )}
              {study.summary.body && (
                <p
                  className={`${COPY} ${MEASURE_TIGHT} text-white [line-height:2]`}
                >
                  {study.summary.body}
                </p>
              )}
              {study.summary.list && (
                <ol
                  className={`${COPY} ${MEASURE_TIGHT} mt-2 space-y-1 text-white [line-height:2]`}
                >
                  {study.summary.list.map((item, i) => (
                    <li key={item} className="flex gap-3">
                      <span className="text-white/50">{i + 1}.</span>
                      {item}
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {study.summary.panel ? (
              <Panel panel={study.summary.panel} />
            ) : study.summary.phones ? (
              // w-full so the row keeps its width when the band is one
              // centred column; the caps on each phone hold the size.
              <Phones phones={study.summary.phones} dark className="w-full" />
            ) : (
              study.summary.shot && <Shot shot={study.summary.shot} dark />
            )}
          </div>
        </section>
      )}

      {study.sections?.map((section, i) => (
        <Section key={section.title} section={section} lead={i === 0} />
      ))}

      {study.timeline && <TimelineBand timeline={study.timeline} />}

      {study.outcome && (
        <section className="bg-[linear-gradient(180deg,#23333f_0%,#151e25_45%,#06080b_100%)] py-[max(3rem,12vw)] text-paper dt:py-24">
          <div className={WRAP}>
            {study.outcome.kicker && (
              <p className={`${LABEL} text-spark`}>{study.outcome.kicker}</p>
            )}

            {/* The figure sits on the same baseline as the end of the read
                beside it, so the number is the thing the eye lands on and
                the qualifications are right there to be checked. */}
            <div className="mt-7 grid gap-[max(2rem,8vw)] dt:grid-cols-12 dt:items-end dt:gap-14">
              <div className="dt:col-span-5">
                <p className="whitespace-pre-line font-serif text-figure leading-[0.95] tracking-[-0.02em]">
                  {study.outcome.figure}
                </p>
                <p className="mt-4 font-sans text-[calc(var(--text-body)*1.35)] font-semibold leading-tight dt:mt-5 dt:text-[1.375rem]">
                  {study.outcome.caption}
                </p>
              </div>

              <div className="dt:col-span-7">
                {study.outcome.body.map((para, i) => (
                  <p
                    key={para.slice(0, 24)}
                    className={`${COPY} text-paper/65 ${i ? "mt-4" : ""}`}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {study.reflection && <ReflectionBlock reflection={study.reflection} />}

      {(study.request || study.fullUrl) && (
        <div className={`${WRAP} py-[max(3.5rem,11vw)] text-center dt:py-24`}>
          <FullStudyLink study={study} />
        </div>
      )}

      <nav
        className={`${WRAP} flex items-start justify-between gap-6 border-t border-ink/15 pt-6 dt:pt-8`}
      >
        {prev ? (
          <StepLink
            to={`/work/${prev.slug}`}
            label="← Previous project"
            title={prev.title}
            align="left"
          />
        ) : (
          <StepLink to="/" label="Back to work" title="Home" align="left" />
        )}
        {next ? (
          <StepLink
            to={`/work/${next.slug}`}
            label="Next project →"
            title={next.title}
            align="right"
          />
        ) : (
          <StepLink to="/" label="Back to work" title="Home" align="right" />
        )}
      </nav>
    </article>
  );
}
