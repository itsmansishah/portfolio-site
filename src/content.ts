export type Project = {
  num: string;
  name: string;
  blurb: string;
  meta: string[];
  role: string;
  /** The meta line above each card title: "01 / QUALTRICS \u00b7 LEAD DESIGNER". */
  company: string;
  /** Set at the right end of that line \u2014 a year, or what the thing is. */
  year: string;
  /** Which filter the card answers to. */
  category: Category;
  caseStudyUrl?: string; // external (e.g. Figma prototype)
  caseStudySlug?: string; // internal case study page
  href?: string; // internal page that isn't a case study (e.g. /races)
  mockSrc?: string;
  /** A silent looping clip in place of the still mock. */
  videoSrc?: string;
  links?: { label: string; url: string }[]; // extra external links, e.g. demo videos
};

/** The filter row above the work grid. "All" is implicit and always first. */
export const CATEGORIES = [
  "AI & Enterprise",
  "Fintech",
  "Side Quests",
] as const;
export type Category = (typeof CATEGORIES)[number];

/** One of the four cards under the case study title. */
export type FactCard = {
  label: string;
  headline?: string; // e.g. "Lead UX Designer"
  meta?: string; // e.g. "2025 – 2026 · Qualtrics"
  body?: string;
  emphasis?: string; // tail of `body`, set bold
  items?: string[];
};

export type Shot = {
  src?: string;
  label: string;
  /** A line under the mock, saying what it is or where it came from. */
  caption?: string;
  /** How the mock is dressed: "card" is the glowing gradient card from the
   *  design (CSS, because Figma bakes a page-coloured background into its
   *  exports); "outline" is the quiet grey rule the home page mocks use. */
  frame?: "card" | "outline";
  /** Adds the Assist button tucked under the card's right edge. */
  fab?: boolean;
};

/** The white panel of options: a heading over a short list of methods. */
export type Panel = {
  title: string;
  subtitle?: string;
  rows: { title: string; body: string }[];
};

/** A mocked data table, drawn in markup rather than exported. */
export type Preview = {
  label: string;
  columns: string[];
  rows: string[][];
  chip?: string;
};

/** A phone screen, shown in a rounded device frame. Until the export lands
 *  it holds its space as a labelled frame, like `Shot` does. */
export type Phone = {
  src?: string;
  /** Shown in the placeholder frame, and used as the alt text. */
  label: string;
  /** A line under the frame, naming the screen. */
  caption?: string;
  /** The frame's shape, where the screen isn't the usual 390 by 844.
   *  A recording of a 16:9 phone is "9 / 16". */
  ratio?: string;
  /** Where the device sits inside a mockup recording, as fractions of the
   *  source, so the empty space around it can be cropped away. */
  trim?: { x: number; y: number; w: number; h: number };
  /** The device's own corner radius, so the crop follows its curve instead
   *  of a rectangle. A CSS border-radius: horizontal / vertical, each a
   *  percentage of the cropped box. */
  corner?: string;
};

/** One lettered decision in a case study: the problem, what I chose, and why,
 *  with the screens it produced alongside. */
export type Decision = {
  letter: string;
  title: string;
  rows: { label: string; body: string }[];
  phones?: Phone[];
};

/** One row of the direction explorations: a screen, shown three ways. It
 *  scrolls on a phone and sits three across on a desktop. */
export type Gallery = {
  label: string;
  title?: string;
  /** A line under the name, saying what the direction is. */
  body?: string;
  phones: Phone[];
};

/** One step of an abstract-to-concrete run. Three of the four panels are
 *  drawn rather than exported, so the row never waits on an asset. */
export type Step = {
  num: string;
  title: string;
  caption: string;
  /** "quote" is the dashed idea card, "doc" the PRD skeleton, "grid" the 5\u00d75
   *  card, "phone" a real screenshot. */
  kind: "quote" | "doc" | "grid" | "phone";
  quote?: string;
  phone?: Phone;
};

/** The run itself, under a scale from one end to the other. */
export type Progression = {
  from: string;
  to: string;
  steps: Step[];
};

/** A colour in a project's palette. */
export type Swatch = { name: string; hex: string };

/** One pass at a screen, in the run of iterations: a small frame with a line
 *  on what that pass got wrong. The last one is the design that shipped. */
export type Iteration = {
  /** The label above the frame — "01", or "05 — Final". */
  num: string;
  src?: string;
  /** Shown in the placeholder frame, and used as the alt text. */
  label: string;
  /** What this pass got wrong. The point of the row; a frame without one is
   *  just a thumbnail. */
  caption?: string;
  /** Picks the step out as the one that shipped. */
  final?: boolean;
};

/** A story beat. It carries a mock, a panel, a preview table or a set of
 *  numbered cards — whichever the section needs. */
export type Section = {
  title: string;
  kicker?: string;
  subtitle?: string;
  body?: string[];
  shot?: Shot;
  panel?: Panel;
  preview?: Preview;
  /** `num` doubles as the card's label — a number, or a word like "Scope". */
  cards?: { num?: string; title: string; body: string }[];
  /** A row of phone screens, in place of a single mock. */
  phones?: Phone[];
  /** Lettered problem / decision / why blocks, alternating left and right. */
  decisions?: Decision[];
  /** A swatch row above whatever else the section carries. */
  palette?: Swatch[];
  /** The abstract-to-concrete run of panels. */
  progression?: Progression;
  /** Labelled rows of alternative directions for the same screen. */
  galleries?: Gallery[];
  /** The run of passes it took to get to the shipped design. */
  iterations?: Iteration[];
  /** Bulleted beats — only on the dark band. */
  list?: string[];
  /** A single call to action — only on the dark band. */
  cta?: { label: string; url: string };
  /** A closing line under the section, set quiet. */
  note?: string;
  /** A closing line under the body, set in full ink — the opposite of `note`.
   *  For the one sentence in a section that should land hardest, usually a
   *  number. */
  emphasis?: string;
  /** An anchor target, so a link elsewhere on the page can reach it. */
  id?: string;
  /** "band" sets the section on the dark gradient, full bleed. "text" is a
   *  beat with no mock at all, run as a single column rather than left half
   *  empty. */
  layout?: "shot-right" | "shot-left" | "wide" | "band" | "text";
};

/** The dark band of where a project stands, as a dated run of steps. */
export type Timeline = {
  kicker: string;
  title: string;
  steps: { when: string; title: string; body: string }[];
  /** A silent 16:9 clip, closing the band under the steps. */
  video?: string;
};

/** Closing notes on what the work taught. */
export type Reflection = {
  kicker: string;
  title: string;
  cards: { label: string; title: string; body: string }[];
  /** A quiet closing line under the cards. */
  note?: string;
};

export type CaseStudy = {
  slug: string;
  title: string;
  subtitle: string;
  cards: FactCard[];
  /** The dark band under the fact cards. Left out where the hero already
   *  carries the paragraph and the screens. */
  summary?: {
    kicker?: string;
    body?: string;
    list?: string[];
    shot?: Shot;
    panel?: Panel;
    phones?: Phone[];
  };
  /** A lead paragraph under the subtitle, above the fact cards. */
  intro?: string;
  /** Shows the "request the full case study" ask \u2014 for work that can't be
   *  shown in full here. A self-initiated project is already all here. */
  request?: boolean;
  /** Where the full case study lives, when it lives somewhere else. Takes
   *  the place of the ask, since there is no longer anything to request. */
  fullUrl?: string;
  /** Sets the screens beside the opening copy, in place of the dark band. */
  hero?: {
    kicker?: string;
    phones?: Phone[];
    cta?: { label: string; url: string };
  };
  sections?: Section[];
  outcome?: { figure: string; caption: string; body: string };
  timeline?: Timeline;
  reflection?: Reflection;
};

export const PROJECTS: Project[] = [
  {
    num: "/01",
    name: "Describe to Design",
    blurb:
      "Describe to Design set out to let people describe what they wanted in plain language and have AI simply build and configure the workflow for them. This project was successfully launched in 2026.",
    meta: ["AI powered", "0-1", "Usability Testing"],
    role: "Lead Designer",
    company: "Qualtrics",
    year: "2026",
    category: "AI & Enterprise",
    caseStudySlug: "describe-to-design",
    mockSrc: "/describe-to-design.png",
    videoSrc: "/describe-to-design.mp4",
  },
  {
    num: "/02",
    name: "Unified Transform",
    blurb:
      "A redesign of how users transform data fields when ingesting information into Qualtrics — replacing two separate, unequal tools (Basic and Advanced Transform) with a single task that lets people move fluidly between AI-assisted, manual, and code-based transformation without ever hitting a dead end. Currently in development, targeting a Q4 2026 launch.",
    meta: ["Redesign", "Design Led Research"],
    role: "Lead Designer",
    company: "Qualtrics",
    year: "2026",
    category: "AI & Enterprise",
    caseStudySlug: "unified-transform",
    mockSrc: "/unified-transform.png",
    videoSrc: "/unified-transform-thumb.mp4",
  },
  {
    num: "/03",
    name: "PitchBook Projects",
    blurb:
      "I worked on the Market Intelligence team at PitchBook. I led the Emerging Markets space, Workspaces, and custom fields and saved lists. The case studies highlight two projects launched in 2021.",
    meta: ["Custom Data", "Mapping Interactions"],
    role: "Lead Designer · Lead Researcher",
    company: "PitchBook",
    year: "2021",
    category: "Fintech",
    mockSrc: "/pitchbook.png",
    links: [
      {
        label: "Analyst Curated Workspaces demo",
        url: "https://drive.google.com/file/d/12XQnwmsbtSXYwcJu6Vtxtd45tnIQnUMJ/view?usp=drive_link",
      },
      {
        label: "List Management demo",
        url: "https://drive.google.com/file/d/1yNu2YRuTIYGydGP2auSLbb4c94L8O0tO/view?usp=drive_link",
      },
    ],
    caseStudyUrl:
      "https://www.figma.com/proto/rZ1VDRfVbJ3xziSJcXC0K1/Case-Studies?node-id=101-8872&viewport=407%2C406%2C0.02&t=ZaXoOVmx3rNedutz-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=101%3A8872&page-id=101%3A8865",
  },
  {
    num: "/04",
    name: "Bingo Card",
    blurb:
      "A web app where a year of goals becomes a 5 by 5 card you share with family and friends \u2014 from a loose idea to a clickable prototype and a build-ready spec.",
    meta: ["0-1", "Prototype", "Design System"],
    role: "Product Designer",
    company: "Side Quest",
    year: "2026",
    category: "Side Quests",
    caseStudySlug: "bingo",
    videoSrc: "/bingo/how-it-works.mp4",
  },
  {
    num: "/05",
    name: "Race Receipts",
    blurb:
      "An interactive web experiment turning endurance race splits, marathon telemetry, elevation, and pacing data into authentic printed-style thermal paper receipts.",
    meta: ["Interactive Web Experiment", "Telemetry"],
    role: "Creative Development",
    company: "Side Quest",
    year: "Interactive",
    category: "Side Quests",
    href: "/races",
    videoSrc: "/race-receipts.webm",
  },
];

// Facts render in a two-column grid, flowing in this order — so the pairs
// land as (Company, Year), (Deliverables, Role), (Team, …).
export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "describe-to-design",
    title: "Describe to Design",
    fullUrl: "https://www.figma.com/deck/P8vu3YyyiS7zc8KSAgPY1Z",
    subtitle:
      "Lowered the barrier to complex automation through natural language.",
    cards: [
      {
        label: "Role",
        headline: "Lead UX Designer",
        meta: "2025 – 2026 · Qualtrics",
      },
      {
        label: "Problem",
        body: "xFlows allow users to automate tasks across their feedback ecosystems, but ",
        emphasis:
          "the manual configuration required significant technical know-how.",
      },
      {
        label: "Deliverables",
        items: [
          "Ship designs (MVP, V2)",
          "Define scope",
          "Usability testing",
          "End-to-End AI Assistant",
        ],
      },
      { label: "Team", items: ["Product Manager", "Engineers", "UX Research"] },
    ],
    summary: {
      body: "We transformed Qualtrics Workflows from an intimidating, manual builder into an intuitive AI collaborator and made powerful enterprise tools accessible to everyone by turning natural language into working automation.",
      shot: {
        src: "/mock-prompt-bar.png",
        label: "PROMPT_BAR.PNG",
        frame: "card",
        fab: true,
      },
    },
    sections: [
      {
        id: "problem",
        kicker: "01 — The problem",
        title:
          "Friction in the builder had become a retention risk, not just a usability one.",
        body: [
          "Workflow builders didn't know where to start, or what they were missing, in a dense technical builder. Competitors were already racing to ship AI-assisted automation, so everyone who gave up halfway now had somewhere else to go.",
          "Everything we'd shipped before this was a better canvas: cleaner nodes, friendlier labels, more templates. None of it moved the number, because the barrier was never the canvas. It was being asked to express an intention as a graph.",
        ],
        emphasis:
          "In the year before we started, more than 60% of workflow builds were abandoned before the first save.",
        layout: "text",
      },
      {
        id: "research",
        kicker: "02 — What we found",
        title:
          "People want an assistant. They do not want it building something before they'd said yes.",
        body: [
          "Nobody in our sessions objected to an AI assisting in building their workflow. What they objected to was it starting without them. Trust was something they expected to earn their way into over a few runs, not something they would hand over on the first one.",
        ],
        cards: [
          {
            num: "Finding 01",
            title:
              "Nobody could tell which part of their sentence was the trigger.",
            body: "People described the automation they wanted in one complete sentence, then stalled at the trigger menu. They knew the logic; they didn't know the specific terminology.",
          },
          {
            num: "Finding 02",
            title: "Nobody would let it build unseen.",
            body: "So the assistant states the trigger, conditions and tasks back, and waits for a yes before it writes anything.",
          },
          {
            num: "Finding 03",
            title: "They wanted to see the process.",
            body: "A stepped-out plan says what the assistant will do, not how it decided. People wanted to see which of their own words became which field, and why it picked that trigger over another.",
          },
        ],
      },
      {
        id: "pivot",
        kicker: "03 — The pivot",
        title:
          "Engineering could build configuration for five tasks. We had more than eighty.",
        body: [
          "Placing the nodes was never the hard part. Configuration was — the assistant actually filling each task in, mapping the fields, choosing the values, handling the authentication. That turned out to be a per-task build, and the platform has more than eighty tasks.",
          "Partway through this, the PM on the project changed. Then the estimate came back: launch with configuration for five tasks.",
          "I pushed back hard. Five tasks means someone describes what they want, watches a workflow appear, and still has to do a ton of manual work.",
          "What settled it was data. I worked with our data analytics team to pull Amplitude usage across real workflows, and the answer was lopsided. Engineering's five tasks would have covered about half of real usage. Twenty covered 91.4%. The extra fifteen bought nearly forty points of coverage. So the ask stopped being \u201cbuild all eighty\u201d and became \u201cbuild these twenty\u201d, and the tasks people reach for first worked properly on day one.",
        ],
        shot: {
          src: "/top20-tasks.png",
          label: "TOP_20_TASKS.PNG",
          caption:
            "Amplitude, last 30 days. Execution counts removed and the tail of the task list blurred.",
        },
        layout: "band",
      },
      {
        id: "describe",
        kicker: "04 — Solution 01 · Describe",
        title: "Type the sentence you'd say out loud.",
        body: [
          "Instead of assembling triggers and logic click by click, you type what you want to happen. \u201cNotify account managers in Slack and create a Zendesk ticket if CSAT is under 6.\u201d",
        ],
        shot: { src: "/mock-request-card.png", label: "REQUEST_CARD.PNG" },
        layout: "shot-right",
      },
      {
        kicker: "04 — Solution 02 · Review",
        title: "A black box creates anxiety, so we showed our work.",
        body: [
          "Before anything is built, Qualtrics Assist states back what it understood, stepped out. You confirm it or correct it. No guesswork, and you keep control of a system that is about to act on your customers.",
          "This step came out of research rather than instinct. People told us plainly that they would use an assistant — just not one that started building before they had confirmed it.",
        ],
        shot: { src: "/mock-assist-outline.png", label: "ASSIST_OUTLINE.PNG" },
        layout: "shot-left",
      },
      {
        kicker: "04 — Solution 03 · Deploy",
        title: "You never start from a blank canvas.",
        body: [
          "D2D lays down the whole foundational skeleton — trigger, conditions, tasks — and a power user can still take it apart and do it by hand.",
        ],
        shot: {
          src: "/mock-workflow-canvas.png",
          label: "WORKFLOW_CANVAS.PNG",
        },
        layout: "wide",
      },
      {
        id: "iterations",
        kicker: "05 — Iterations",
        title: "How the assistant got down to three steps.",
        body: [
          "Each pass fixed something the one before it got wrong.",
        ],
        // The frames and the lines under them are still to come: without a
        // src each one holds its space as a labelled placeholder, so dropping
        // the real exports in later moves nothing.
        iterations: [
          { num: "01", label: "ITERATION_01" },
          { num: "02", label: "ITERATION_02" },
          { num: "03", label: "ITERATION_03" },
          { num: "04", label: "ITERATION_04" },
          {
            num: "05 — Final",
            label: "FINAL",
            caption: "Describe, review, deploy.",
            final: true,
          },
        ],
      },
    ],
    outcome: {
      figure: "60% increase",
      caption: "in successful workflow executions.",
      body: "By lowering the barrier to entry and replacing click-by-click friction with an AI assistant, Describe to Design successfully transformed an intimidating feature into an everyday tool.",
    },
  },
  {
    slug: "unified-transform",
    title: "Unified Transform",
    request: true,
    subtitle:
      "Replacing two unequal tools with one — built on research that predicted the confusion before it ever shipped.",
    cards: [
      {
        label: "Role",
        headline: "Lead UX Research & Design",
        meta: "2026 · Qualtrics",
      },
      {
        label: "Problem",
        body: "Basic Transform's success created demand for complex, multi-field transforms — ",
        emphasis: "the default plan was a second, unequal tool.",
      },
      {
        label: "Deliverables",
        items: [
          "Prototype research",
          "Design principles",
          "Unified entry modal",
          "Split-pane workspace",
        ],
      },
      {
        label: "Team",
        items: [
          "Product Manager",
          "Engineering",
          "UX Research (Leah Zhu-Ireland)",
        ],
      },
    ],
    summary: {
      kicker: "All in one",
      body: "Why unify Basic, Advanced Transform, and code transform",
      list: [
        "reduce user confusion",
        "more flexibility",
        "greater scalability",
      ],
      panel: {
        title: "How do you want to set up your transformations?",
        subtitle: "One entry point. Every method lands in the same workspace.",
        rows: [
          {
            title: "Transform with AI",
            body: "Describe what you need — get a reviewable rule list with live preview.",
          },
          {
            title: "Transform manually",
            body: "Map fields yourself using the data mapper.",
          },
          {
            title: "Code transform",
            body: "Write Python for complex, multi-step logic.",
          },
        ],
      },
    },
    sections: [
      {
        title: "Basic Transform",
        body: [
          "When I joined Qualtrics in 2022, I owned Basic Transform — a task built to close a real gap: users ingesting data had no simple way to reshape it in-flight.",
          "It shipped, and it worked. That success surfaced a harder problem: users wanted more complex, multi-field transformations. The default instinct from the team was to build a second, separate task, Advanced Transform.",
        ],
        shot: {
          src: "/basic-transform.png",
          label: "BASIC_TRANSFORM.PNG",
          frame: "outline",
        },
        layout: "shot-left",
      },
      {
        title: "One entry point, one workspace.",
        subtitle:
          "Every path — AI, manual, or code — starts at the same modal and lands in the same split-pane workspace.",
        panel: {
          title: "How do you want to set up your transformations?",
          subtitle:
            "Choose a method — you can always start over if you change your mind.",
          rows: [
            {
              title: "Transform with AI",
              body: "Describe what you need. AI generates a reviewable rule list with live preview.",
            },
            {
              title: "Transform manually",
              body: "Map fields manually using the data mapper.",
            },
            {
              title: "Code transform",
              body: "Write Python for complex multi-step logic.",
            },
          ],
        },
      },
      {
        title: "See it work before you commit.",
        body: [
          "Your real rows update next to every rule you write. No sample file to upload, no separate validation step — just your data, live, including the edge cases that usually slip through.",
        ],
        preview: {
          label: "Live preview",
          columns: ["full_name", "AccountID", "created_at", "needs_review"],
          rows: [
            ["Mansi Shah", "91228440", "2025-01-03", "no"],
            ["Tracy Sherwin", "21439885", "2025-10-15", "yes"],
            ["Jorge Lopez", "10233904", "2025-03-21", "no"],
          ],
          chip: "catherine zeta-jones → Catherine Zeta-Jones",
        },
        layout: "shot-left",
      },
      {
        title: "Built to be the only tool you reach for.",
        cards: [
          {
            num: "01",
            title: "No wrong door",
            body: "Start manual, fall back to AI, or the reverse — without leaving the task.",
          },
          {
            num: "02",
            title: "One source of truth",
            body: "A single transformation list, whether a rule came from AI, manual mapping, or code.",
          },
          {
            num: "03",
            title: "Progressive power",
            body: "Three entry points — AI, manual, code — with the AI-generated formula always visible.",
          },
          {
            num: "04",
            title: "Always visible data",
            body: "A live preview sits permanently beside the rule list, not validated after the fact.",
          },
        ],
      },
    ],
    timeline: {
      kicker: "Where it stands",
      title: "In development, targeting Q4 2026",
      steps: [
        {
          when: "Dec 2025",
          title: "Prototype research",
          body: "AI-assisted transformation study",
        },
        {
          when: "Late '25 – mid '26",
          title: "Making the case",
          body: "Fighting to get it prioritized",
        },
        {
          when: "May 2026",
          title: "Design lifecycle",
          body: "Mockups, A/B comparisons, handoff",
        },
        { when: "Now", title: "In build", body: "Moving through engineering" },
        {
          when: "Q4 2026",
          title: "Target launch",
          body: "Replaces Basic + Advanced",
        },
      ],
      video: "/unified-transform.mp4",
    },
    reflection: {
      kicker: "Reflection",
      title: "What this project sharpened.",
      cards: [
        {
          label: "01 — Advocating for research",
          title: "Research is an argument-winning tool, not a phase.",
          body: "I turned the disagreement into a testable question — run the study before the direction is locked, not after.",
        },
        {
          label: "02 — Pushing back, on the record",
          title: "Naming a specific problem beats naming a bad feeling.",
          body: "The capability-gap concern held up because it was concrete, and because I stayed with it through the fight that followed.",
        },
        {
          label: "03 — Thinking systematically",
          title: "The tell was structural, not visual.",
          body: "Seeing it meant stepping back from screens to ask what mental model the system was actually asking people to hold.",
        },
      ],
    },
  },
  {
    slug: "bingo",
    title: "Bingo Card",
    subtitle: "Twenty-five things you want to do this year.",
    intro:
      "I designed Bingo, a web app where a year of goals becomes a 5 by 5 card you share with family and friends. This is how I got from a loose idea to a clickable prototype and a build-ready spec.",
    cards: [
      {
        label: "Role",
        headline: "Product Designer",
        meta: "Solo, self-initiated",
      },
      { label: "Timeline", headline: "Dec 2026" },
      { label: "Platform", headline: "Mobile and desktop friendly" },
      {
        label: "Tools",
        items: [
          "Claude for exploration and prototype",
          "Claude Code for build",
        ],
      },
    ],
    hero: {
      phones: [
        { src: "/bingo/goal-page.png", label: "Goal page" },
        { src: "/bingo/saved-card.png", label: "Saved card" },
        { src: "/bingo/check-in.png", label: "Check-in sheet" },
      ],
    },
    sections: [
      {
        kicker: "01 \u2014 The problem",
        title:
          "Goal apps feel like homework. I wanted one that feels like a game you play with people you love.",
        body: [
          "My sisters and I have a tradition of making goal bingo cards every year, and my favorite part is checking in with each other and learning what we\u2019re all into. I built this app so we can keep playing it together, and so friends can join in too.",
        ],
        cards: [
          {
            title: "Warm, not competitive",
            body: "The card is shared to cheer each other on, not to rank anyone.",
          },
          {
            title: "Small enough to finish",
            body: "Twenty-four squares and one free square. A bingo is a milestone you can reach.",
          },
          {
            title: "A place for memories",
            body: "Each check-in can hold a note, a photo or a voice memo, so the card turns into a keepsake.",
          },
        ],
      },
      {
        kicker: "02 \u2014 Grounding the work",
        title:
          "I wrote the Product requirements doc (PRD) first, so every screen had something to answer to.",
        progression: {
          from: "Abstract",
          to: "Concrete",
          steps: [
            {
              num: "01",
              title: "Idea",
              caption: "One sentence",
              kind: "quote",
              quote: "A year of goals, played with people I love.",
            },
            {
              num: "02",
              title: "PRD",
              caption: "Scope and rules",
              kind: "doc",
            },
            {
              num: "03",
              title: "Structure",
              caption: "Tabs and a 5\u00d75 grid",
              kind: "grid",
            },
            {
              num: "04",
              title: "Screens",
              caption: "Designed to match",
              kind: "phone",
              phone: {
                src: "/bingo/saved-card.png",
                label: "The finished card screen",
              },
            },
          ],
        },
      },
      {
        kicker: "03 \u2014 Design",
        title: "Exploring design directions & creating a system.",
        galleries: [
          {
            label: "Direction 1",
            title: "Warm and light",
            body: "Warm paper, serif headlines and coloured squares.",
            phones: [
              {
                src: "/bingo/direction-1-overview.png",
                label: "Direction 1, Overview screen",
                caption: "Overview",
              },
              {
                src: "/bingo/direction-1-check-in.png",
                label: "Direction 1, Check-in screen",
                caption: "Check-in",
              },
              {
                src: "/bingo/direction-1-edit-board.png",
                label: "Direction 1, Edit bingo board screen",
                caption: "Edit bingo board",
              },
            ],
          },
          {
            label: "Direction 2",
            title: "Dark and vivid",
            body: "A dark canvas with vivid, saturated tiles.",
            phones: [
              {
                src: "/bingo/direction-2-overview.png",
                label: "Direction 2, Overview screen",
                caption: "Overview",
              },
              {
                src: "/bingo/direction-2-check-in.png",
                label: "Direction 2, Check-in screen",
                caption: "Check-in",
              },
              {
                src: "/bingo/direction-2-edit-board.png",
                label: "Direction 2, Edit bingo board screen",
                caption: "Edit bingo board",
              },
            ],
          },
          {
            label: "Direction 3",
            title: "Calm and editorial",
            body: "Muted plum, serif italics and plenty of air.",
            phones: [
              {
                src: "/bingo/direction-3-overview.png",
                label: "Direction 3, Overview screen",
                caption: "Overview",
              },
              {
                src: "/bingo/direction-3-check-in.png",
                label: "Direction 3, Check-in screen",
                caption: "Check-in",
              },
              {
                src: "/bingo/direction-3-edit-board.png",
                label: "Direction 3, Edit bingo board screen",
                caption: "Edit bingo board",
              },
            ],
          },
        ],
      },
      {
        kicker: "04 \u2014 Design system",
        title: "One small system, built to hand off.",
        cards: [
          { title: "Newsreader", body: "Headlines and goal titles." },
          { title: "Instrument Sans", body: "Interface and labels." },
        ],
        palette: [
          { name: "Paper", hex: "#F3EEE9" },
          { name: "Ink", hex: "#221A24" },
          { name: "Go", hex: "#7DBDB7" },
          { name: "Make", hex: "#F0B3C4" },
          { name: "Move", hex: "#CBD28B" },
          { name: "Taste", hex: "#F29A7F" },
        ],
        cta: {
          label: "Open the design system",
          url: "https://claude.ai/artifact/BLAK11iw8QrrgZm9MRF7qb",
        },
      },
      {
        kicker: "05 \u2014 Key decisions",
        title: "Three problems that shaped the product.",
        decisions: [
          {
            letter: "A",
            title: "Long goals don\u2019t fit in a square.",
            rows: [
              {
                label: "Problem",
                body: "People write goals like \u201cRun a half marathon in under two hours\u201d, but a square holds about 18 characters.",
              },
              {
                label: "Decision",
                body: "A short title lives on the square. The full goal becomes the description on its own goal page, where the memories live. The short title is made automatically and can be edited.",
              },
              {
                label: "Why",
                body: "The card stays readable at a glance and the goal keeps its full meaning. The goal page borrows the check-in rhythm from How We Feel.",
              },
            ],
            phones: [
              { src: "/bingo/add-square.png", label: "Add a square sheet" },
              { src: "/bingo/goal-page.png", label: "Goal page" },
            ],
          },
          {
            letter: "B",
            title: "Editing and checking in shouldn\u2019t collide.",
            rows: [
              {
                label: "Problem",
                body: "If you can move squares while checking them off, a stray tap can reshuffle your year.",
              },
              {
                label: "Decision",
                body: "A separate Edit mode. Check-ins pause while you edit. You can drag squares, fill every empty square with ideas, or shuffle. Shuffle is all or nothing, with Undo.",
              },
              {
                label: "Why",
                body: "Two clear states are easier to trust than one clever one. Making shuffle all-or-nothing kept the control simple, and drag stays for people who want to place every square.",
              },
            ],
            phones: [
              { src: "/bingo/edit-mode.png", label: "Edit mode" },
              {
                src: "/bingo/fill-squares.png",
                label: "Fill empty squares sheet",
              },
            ],
          },
          {
            letter: "C",
            title: "Too many buttons on the card.",
            rows: [
              {
                label: "Problem",
                body: "Edit and Share sat next to each other and repeated what the menu already did.",
              },
              {
                label: "Decision",
                body: "One ellipsis menu holds Share, Switch card, New card, Rename, Sharing settings and Delete. Edit stays beside it on the phone. On desktop it moved into the menu.",
              },
              {
                label: "Why",
                body: "Fewer controls means a calmer card. Review comments on the screens caught the redundancy, so it was cut.",
              },
            ],
            phones: [
              { src: "/bingo/card-menu.png", label: "Card menu" },
              { src: "/bingo/group-page.png", label: "Group page" },
            ],
          },
        ],
      },
      {
        id: "prototype",
        kicker: "06 \u2014 Prototype",
        title: "Not just screens: a card you can actually play.",
        body: [
          "Where I hadn\u2019t designed a screen yet, I filled the gap as a UX partner would: sign-in with an emailed code, build and shuffle, check-ins with voice memos, a bingo moment, groups, invites, and error and offline states.",
        ],
        list: [
          "Add a goal and watch the short title appear",
          "Check in and see progress and memories build up",
          "Complete a line for a bingo",
          "Cheer on a friend\u2019s card in a group",
        ],
        phones: [
          {
            src: "/bingo/app-phone.mp4",
            label: "The prototype on a phone",
            // The device sits at 122,88 and is 836 by 1744 of the 1080 by
            // 1920 recording, so the cream around it is cropped off.
            ratio: "836 / 1744",
            trim: { x: 122 / 1080, y: 88 / 1920, w: 836 / 1080, h: 1744 / 1920 },
            // Its corners run to a radius of 110, which is 13.16% of that
            // box across and 6.31% down. Stated both ways, the arc stays
            // circular at whatever size the frame is drawn.
            corner: "13.16% / 6.31%",
          },
        ],
        cta: {
          label: "Open the prototype",
          url: "https://claude.ai/artifact/6DHzbaQRowWXxbwKzNCjWh",
        },
        layout: "band",
      },
      {
        kicker: "07 \u2014 Handoff",
        title: "From design to build.",
        body: [
          "A written spec covers the stack (Next.js, Supabase, installable web app first), link-only invites and the launch tabs. A prompt I wrote handles the shortening behavior with the Claude API, with a fallback if it fails. The App Store version comes after the web app.",
        ],
        cards: [
          {
            title: "Spec",
            body: "Requirements for build, with design and spec conflicts called out.",
          },
          {
            title: "Shortening prompt",
            body: "Structured output, an 18-character limit, validation and a fallback.",
          },
          {
            title: "Design system",
            body: "Tokens and components for the build to match.",
          },
        ],
      },
    ],
    reflection: {
      kicker: "08 \u2014 Reflection",
      title: "What I\u2019d do next.",
      cards: [
        {
          label: "01 \u2014 Testing",
          title: "Test it with real people.",
          body: "Five people, one week, three tasks: build a card, check in, cheer a friend.",
        },
        {
          label: "02 \u2014 Open questions",
          title: "Settle what\u2019s still undecided.",
          body: "Per-check-in privacy, whether a browse tab ever returns, and a dark mode.",
        },
        {
          label: "03 \u2014 Desktop",
          title: "Take it past the phone.",
          body: "The layouts exist; the prototype is phone only so far.",
        },
      ],
      note: "How I worked: I designed with Claude as a collaborator. I set the direction, judged every option and cut what didn\u2019t fit.",
    },
  },
];

export const ABOUT = {
  intro: "I'm Mansi",
  pronunciation: "(pronounced mon-see)",
  body: [
    "By day, I'm a Sr. Product Designer at Qualtrics, where I get to untangle complicated problems into experiences that feel simple. Outside of that, I'm equal parts restless tinkerer, designer, and random hobby collector. I find so much joy in the process of making and exploring: building interactive web experiments, knitting cozy sweaters, training for my next marathon, and frequently googling “ice cream near me.”",
    "I value living a life anchored in curiosity and quiet creativity — and I'm always up for talking design, sweaters, or good ice cream spots. feel free to say hi!",
  ],
  /** Sits under the portrait in the dossier. */
  caption: "Mansi Shah • New York, NY",
  /** The hobbies named in the bio, given a little more room. */
  grounded: {
    title: "offline activities",
    cards: [
      {
        title: "Marathon Training",
        body: "Most of my ideas don’t happen at my desk. They happen a few miles into a run, exhibit A: ",
        link: { label: "race receipts", to: "/races" },
      },
      {
        title: "Knitting",
        body: "Knitting forces me to slow down whether I want to or not. I'm counting stitches a few dozen times, figuring out shaping, trying to plan a whole other project when I am only a fraction of the way through with the first one.",
      },
      {
        title: "Ice Cream Hunts",
        body: "Long coffee walks through neighborhoods I don’t know yet, usually ending with me googling “ice cream near me” for the hundredth time. Always accepting recommendations.",
      },
    ],
  },
  /** Where the work in the grid above actually happened. */
  timeline: {
    title: "Where I’ve Designed",
    roles: [
      {
        company: "Qualtrics",
        role: "Senior Product Designer",
        when: "2022 — Present",
        where: "New York",
        body: "AI Workflows, Ingestion & Data Transformation — Describe to Design and Unified Transform.",
      },
      {
        company: "PitchBook",
        role: "Lead Designer · Lead Researcher",
        when: "2020 — 2022",
        where: "",
        body: "Market Intelligence, Emerging Markets, Workspaces, and custom fields & saved lists.",
      },
    ],
  },
};

export const CONTACT = {
  email: "mansishah120@gmail.com",
  linkedinUrl: "https://www.linkedin.com/in/mansishah120/",
  linkedinLabel: "Linkedin",
  resumeUrl: "/Mansi_Shah_Resume.pdf",
};
