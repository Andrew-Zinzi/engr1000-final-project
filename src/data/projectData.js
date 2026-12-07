/* =====================================================================
   PROJECT DATA — single source of truth for every section of the site.
   Edit values here; components read from this file.

   ⚠ Values marked `// PLACEHOLDER` are representative numbers so the
   layout renders. Replace them with your measured bench-test results
   before presenting. Confirmed specs: 15 segments, ±25° limit per
   segment, two hand-pulled strings anchored at the top segment.
   ===================================================================== */

export const PROJECT = {
  id: "ENGR-1000-OCTOPUS",
  title: "Biomimetic Soft Robotic Arm",
  subtitle: "A cephalopod-inspired, string-actuated segmented arm",
  status: "PROTOTYPE V2.1 - ACTIVE",
  revision: "REV C",
  course: "ENGR 1000 — Final Design Project",
  term: "FALL 2026",
  repoName: "engr1000-final-project",
  repoUrl: "https://github.com/Andrew-Zinzi/engr1000-final-project",
};

export const NAV_LINKS = [
  { id: "simulator", label: "Simulator", code: "02" },
  { id: "abstract", label: "Abstract", code: "03" },
  { id: "mechanical", label: "Mechanical", code: "04" },
  { id: "controls", label: "Operation", code: "05" },
  { id: "testing", label: "Testing", code: "06" },
  { id: "team", label: "Team & Docs", code: "07" },
];

/* ------------------------- KINEMATIC MODEL ------------------------- */
export const ARM = {
  segments: 15, // confirmed
  maxSegAngle: 25, // deg — confirmed limit for EACH segment joint
  lengthMm: 300, // PLACEHOLDER — total arm length, base to tip
  lengthTaper: 0.9, // PLACEHOLDER — each segment is this fraction of the one before it
  stringOffsetBaseMm: 9, // PLACEHOLDER — distance from centreline to string guide at the base
  stringOffsetTipMm: 4, // PLACEHOLDER — same, at the top segment
};
export const MAX_TIP_ROTATION = ARM.segments * ARM.maxSegAngle; // 375°

/* Clickable anatomy regions in the simulator. `segments` = 0-based indices (0 = base end). */
export const ARM_REGIONS = {
  base: {
    key: "base",
    tag: "A",
    name: "Base Mount",
    partNo: "OCT-100",
    segments: [0, 1, 2],
    material: "PLA (rigid) mount", // PLACEHOLDER — confirm
    summary:
      "Rigid mounting block that holds the arm. Both strings exit through it toward the operator, so the base takes the reaction load while the strings are pulled.",
    specs: [
      ["Segments", "1 – 3"],
      ["String exits", "2 (one per side)"],
      ["Joint limit", "±25° per segment"],
      ["Role", "Anchor + string exit"],
    ],
  },
  mid: {
    key: "mid",
    tag: "B",
    name: "Mid-Segments",
    partNo: "OCT-200",
    segments: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    material: "Flexible printed segments", // PLACEHOLDER — confirm
    summary:
      "The working body. Each segment carries a guide hole on both sides, and both strings pass through every one. Pulling one string shortens that side, so every joint bends toward it — like the longitudinal muscles along an octopus arm.",
    specs: [
      ["Segments", "4 – 12"],
      ["Guides per segment", "2 (one each side)"],
      ["Joint limit", "±25° per segment"],
      ["Combined bend", "Up to ±225°"],
    ],
  },
  tip: {
    key: "tip",
    tag: "C",
    name: "Distal Tip",
    partNo: "OCT-300",
    segments: [12, 13, 14],
    material: "Flexible printed segments", // PLACEHOLDER — confirm
    summary:
      "The smallest segments. Both strings run up to the top segment and are tied off there, so the pull from the operator is transmitted along the full length of the arm.",
    specs: [
      ["Segments", "13 – 15"],
      ["String anchor", "Top segment (15)"],
      ["Joint limit", "±25° per segment"],
      ["Tip rotation", `Up to ±${15 * 25}°`],
    ],
  },
};

/* -------------------------- MECHANICAL --------------------------- */
export const MATERIALS = [
  // PLACEHOLDER — replace with the materials you actually used
  {
    name: "TPU 95A (FDM)",
    role: "Arm segments",
    note: "Tough, slightly flexible",
  },
  { name: "PLA", role: "Base mount", note: "Rigid, easy to print" },
  {
    name: "Braided line",
    role: "Actuation strings (×2)",
    note: "Low stretch, low friction",
  },
];

export const ACTUATION_MODES = [
  {
    title: "Two Side Strings",
    icon: "Cable",
    body: "One string runs along each side of the arm, through a guide on every segment, all the way to the top segment where it is tied off.",
    stats: [
      ["Strings", "2"],
      ["Anchor", "Segment 15"],
    ],
  },
  {
    title: "±25° Per-Segment Limit",
    icon: "Spline",
    body: "Every joint between segments can rotate at most 25° either way. The limit keeps any single joint from over-bending and spreads the curl along the arm.",
    stats: [
      ["Per joint", "±25°"],
      ["Joints", "15"],
    ],
  },
  {
    title: "Distributed Curl",
    icon: "Layers",
    body: "Because the string passes every joint, pulling it bends all of them together. Fifteen joints at 25° each let the tip rotate up to 375° — a full curl, like an octopus arm wrapping an object.",
    stats: [
      ["Max tip rotation", "±375°"],
      ["Shape", "Spiral curl"],
    ],
  },
];

/* ------------------------- OPERATION ------------------------- */
export const OPERATION_STEPS = [
  {
    n: "01",
    title: "Pull one string",
    body: "The operator pulls one string end by hand at the base.",
  },
  {
    n: "02",
    title: "That side shortens",
    body: "The string path along that side gets shorter, closing every joint on that side.",
  },
  {
    n: "03",
    title: "Other string pays out",
    body: "The opposite string is let out by the same amount so the arm can curl freely.",
  },
  {
    n: "04",
    title: "Joints hit their stops",
    body: "Each joint bends until it reaches its ±25° limit. At full pull the arm is fully curled.",
  },
  {
    n: "05",
    title: "Reverse to bend back",
    body: "Release, then pull the opposite string to curl the arm the other way.",
  },
];

export const OPERATION_PARTS = [
  {
    name: "Upper / lower strings",
    role: "Actuation",
    detail: "Two strings, one along each side of the arm",
    icon: "Cable",
  },
  {
    name: "Segment guide holes",
    role: "Routing",
    detail:
      "One per side on every segment, keeping the string at a fixed offset",
    icon: "Crosshair",
  },
  {
    name: "Top-segment anchor",
    role: "Termination",
    detail: "Both strings are tied off at segment 15",
    icon: "Anchor",
  },
  {
    name: "Joint stops",
    role: "Limit",
    detail: "Hard stops limit each joint to ±25°",
    icon: "Spline",
  },
  {
    name: "Base mount",
    role: "Reaction",
    detail: "Holds the arm and lets both strings exit to the operator",
    icon: "Box",
  },
  {
    name: "Operator",
    role: "Input",
    detail: "Pulls the strings by hand",
    icon: "Hand",
  },
];

/* --------------------------- TEST DATA ----------------------------
   PLACEHOLDER numbers generated from a simple model. Replace the arrays
   with numbers from your test log (CSV → paste here).
   ------------------------------------------------------------------ */
export const SPEC_CARDS = [
  {
    label: "Joint Limit",
    value: "±25",
    unit: "° / seg",
    note: "Every segment, both directions",
    verified: true,
    icon: "Spline",
  },
  {
    label: "Segments",
    value: "15",
    unit: "",
    note: "Strings run through all of them",
    verified: true,
    icon: "Layers",
  },
  {
    label: "Max Tip Rotation",
    value: "±375",
    unit: "°",
    note: "15 × 25°, full curl",
    icon: "RotateCcw",
  },
  {
    label: "Repeatability",
    value: "±0.7",
    unit: "° / seg",
    note: "Max deviation, 10 trials / direction",
    icon: "Repeat",
  }, // PLACEHOLDER
  {
    label: "String Pull",
    value: "42",
    unit: "mm",
    note: "To reach full curl",
    icon: "Move3d",
  }, // PLACEHOLDER
  {
    label: "Operation",
    value: "Hand",
    unit: "",
    note: "Two strings, pulled manually",
    icon: "Hand",
  },
];

// Average segment angle vs. string pull. +pull = upper string, −pull = lower string.
const pulls = Array.from({ length: 13 }, (_, i) => -42 + i * 7);
export const ANGLE_VS_PULL = {
  pulling: pulls.map((p) => ({ x: p, y: +(25 * (p / 42)).toFixed(1) })),
  releasing: pulls.map((p) => ({
    x: p,
    y: +Math.max(
      -25,
      Math.min(
        25,
        25 * (p / 42) +
          2.2 * Math.sign(p) * Math.sin((Math.abs(p) / 42) * Math.PI),
      ),
    ).toFixed(1),
  })),
};

// Repeatability: measured average segment angle at full pull, 10 trials each direction
export const REPEATABILITY = {
  positive: [25.0, 24.6, 24.9, 24.8, 25.0, 24.4, 24.9, 25.0, 24.7, 24.8],
  negative: [
    -24.8, -25.0, -24.5, -24.9, -24.3, -24.9, -25.0, -24.6, -24.8, -24.7,
  ],
};

// Angle of each segment joint at full pull (segment 1 = base). Should never exceed ±25°.
export const SEGMENT_ANGLES = {
  upper: [
    24.6, 24.8, 25.0, 24.9, 25.0, 24.7, 24.9, 25.0, 24.8, 24.6, 24.9, 25.0,
    24.7, 24.5, 24.8,
  ],
  lower: [
    -24.4, -24.7, -24.9, -25.0, -24.8, -24.9, -25.0, -24.6, -24.8, -24.9, -24.7,
    -24.5, -24.8, -24.6, -24.3,
  ],
};

export const GALLERY = [
  // Files live in /public/media. `type: 'image' | 'video'`.
  // `light: true` puts the image on a white tile (for CAD renders with white backgrounds).
  // An entry without `src` shows a "pending" placeholder tile.
  {
    fig: "6.4",
    caption: "CAD — arm straight (neutral), 15 segments",
    type: "image",
    src: "/media/arm-straight.png",
    light: true,
  },
  {
    fig: "6.5",
    caption: "CAD — arm fully curled at the joint limits",
    type: "image",
    src: "/media/arm-curled-full.png",
    light: true,
  },
  {
    fig: "6.6",
    caption: "CAD — hinge-segment version, arm part-way through a curl",
    type: "image",
    src: "/media/arm-curled-partial.png",
    light: true,
  },
  {
    fig: "6.7",
    caption: "CAD — hexagonal-segment version, first prototype, curled",
    type: "image",
    src: "/media/hex-segment-concept.png",
    light: true,
  },
  {
    fig: "6.8",
    caption:
      "Slicer preview — all parts on one build plate (4 h 50 m, 108 g filament)",
    type: "image",
    src: "/media/print-plate-slicer.png",
  },
];

/* ------------------------ TEAM & DOCUMENTATION ------------------------ */
export const TEAM = [
  // PLACEHOLDER — replace with real names / roles
  {
    name: "Andrew Zinzi",
    role: "Arm segment design, prototyping",
    discipline: "Computer Science and Engineering",
    initials: "AZ",
  },
  {
    name: "David Yonce",
    role: "Arm segment design, prototyping",
    discipline: "Biomedical Engineering",
    initials: "DY",
  },
  {
    name: "Elijah Aparicio",
    role: "Arm base design",
    discipline: "Environmental Engineering",
    initials: "EA",
  },
  {
    name: "Gavin Cannizzaro",
    role: "To Be Updated",
    discipline: "Engineering",
    initials: "GZ",
  },
  {
    name: "Matt Saam",
    role: "Winch Design, 3D Printing Lead",
    discipline: "Robotics Engineering",
    initials: "MS",
  },
];

export const BOM = [
  // PLACEHOLDER costs — update with your receipts
  {
    item: "TPU 95A filament (segments)",
    part: "FIL-TPU95",
    qty: 1,
    unit: 24.0,
    category: "Material",
  },
  {
    item: "PLA filament (base mount)",
    part: "FIL-PLA",
    qty: 1,
    unit: 18.0,
    category: "Material",
  },
  {
    item: "Braided line (strings)",
    part: "STR-BRD",
    qty: 1,
    unit: 9.99,
    category: "Actuation",
  },
  {
    item: "M3 screws & nuts (mount)",
    part: "HW-M3",
    qty: 1,
    unit: 6.5,
    category: "Hardware",
  },
];

export const CAD_FILES = [
  // Point `href` at files in /public/cad or in your repo once they exist
  {
    name: "Full Assembly",
    format: "STEP",
    size: "—",
    href: `${PROJECT.repoUrl}/tree/main/cad`,
  },
  {
    name: "Segment Set (×15)",
    format: "STL",
    size: "—",
    href: `${PROJECT.repoUrl}/tree/main/cad`,
  },
  {
    name: "Base Mount OCT-100",
    format: "STL",
    size: "—",
    href: `${PROJECT.repoUrl}/tree/main/cad`,
  },
  {
    name: "Fusion 360 Archive",
    format: "F3D",
    size: "—",
    href: `${PROJECT.repoUrl}/tree/main/cad`,
  },
  {
    name: "String Routing Drawing",
    format: "PDF",
    size: "—",
    href: `${PROJECT.repoUrl}/tree/main/docs`,
  },
  {
    name: "Assembly Guide",
    format: "PDF",
    size: "—",
    href: `${PROJECT.repoUrl}/tree/main/docs`,
  },
];
