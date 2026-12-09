/* =====================================================================
   PROJECT DATA — single source of truth for every section of the site.
   Edit values here; components read from this file.

   Content follows the team's ENGR1000 project poster (Group 67).
   Confirmed: 15 segments, ±25° limit per segment, two hand-pulled wires.
   Values marked `// PLACEHOLDER` are model estimates, not measurements.
   ===================================================================== */

export const PROJECT = {
  id: "ENGR-1000-OCTOPUS",
  title: "Articulating Octopus Tentacle",
  subtitle: "A 3D-printed, wire-driven tentacle inspired by the octopus",
  status: "PROTOTYPE V2.1 - ACTIVE",
  revision: "REV C",
  course: "ENGR1000: Orientation to Engineering Project",
  term: "FALL 2026",
  group: "67",
  advisor: "Dr. Visar Ajeti",
  school: "UConn College of Engineering",
  repoName: "engr1000-final-project",
  repoUrl: "https://github.com/Andrew-Zinzi/engr1000-final-project",
};

export const NAV_LINKS = [
  { id: "simulator", label: "Simulator", code: "02" },
  { id: "abstract", label: "Abstract", code: "03" },
  { id: "mechanical", label: "Mechanical", code: "04" },
  { id: "controls", label: "Operation", code: "05" },
  { id: "development", label: "Development", code: "06" },
  { id: "team", label: "Team", code: "07" },
];

/* ------------------------- KINEMATIC MODEL ------------------------- */
export const ARM = {
  segments: 15, // confirmed
  maxSegAngle: 25, // deg — confirmed limit for EACH segment joint
  lengthMm: 300, // PLACEHOLDER — total arm length, base to tip
  lengthTaper: 0.9, // PLACEHOLDER — each segment is this fraction of the one before it
  wireOffsetBaseMm: 9, // PLACEHOLDER — distance from centreline to wire guide at the base
  wireOffsetTipMm: 4, // PLACEHOLDER — same, at the top segment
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
    material: "3D-printed PLA",
    summary:
      "3D-printed base that the tentacle sits on. Both wires exit here toward the operator. The plan is for a future version of the base to house the winch motors.",
    specs: [
      ["Segments", "1 – 3"],
      ["Wire exits", "2 (one per side)"],
      ["Joint limit", "±25° per segment"],
      ["Role", "Anchor + wire exit"],
    ],
  },
  mid: {
    key: "mid",
    tag: "B",
    name: "Mid-Segments",
    partNo: "OCT-200",
    segments: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    material: "3D-printed PLA links on hinge pins",
    summary:
      "The working body. Each segment carries a guide hole on both sides, and both wires pass through every one. Pulling one wire shortens that side, so every joint bends toward it — like the longitudinal muscles along an octopus arm.",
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
    material: "3D-printed PLA links on hinge pins",
    summary:
      "The smallest links. Both wires run up to an end cap on the top segment, which stops them slipping. The thinnest printed pins kept snapping, so nails replaced them, held in with PLA from a 3D pen.",
    specs: [
      ["Segments", "13 – 15"],
      ["Wire anchor", "End cap (segment 15)"],
      ["Joint limit", "±25° per segment"],
      ["Tip rotation", `Up to ±${15 * 25}°`],
    ],
  },
};

/* -------------------------- MECHANICAL --------------------------- */
export const MATERIALS = [
  {
    name: "PLA (3D printed)",
    role: "Links, base and end cap",
    note: "15% infill to limit weight, material and pulling torque",
  },
  {
    name: "Metal wire",
    role: "Actuation wires",
    note: "Adds structure and survives the torque needed to pull",
  },
  {
    name: "Printed pins",
    role: "Hinges on the larger links",
    note: "Printed with duplicates in case of breakage",
  },
  {
    name: "Nails",
    role: "Hinges on the smaller links",
    note: "Replaced thin printed pins; secured with PLA from a 3D pen",
  },
  {
    name: "Glue dots",
    role: "Grip",
    note: "Emulate the grip of a tentacle",
  },
];

export const ACTUATION_MODES = [
  {
    title: "Two Side Wires",
    icon: "Cable",
    body: "One wire runs along each side of the arm, through a guide on every segment, all the way to the end cap at the top segment.",
    stats: [
      ["Wires", "2"],
      ["Anchor", "End cap"],
    ],
  },
  {
    title: "±25° Per-Segment Limit",
    icon: "Spline",
    body: "Every joint between segments can rotate at most 25° either way. The maximum angle came from our slot-socket prototype and keeps the tentacle from going limp.",
    stats: [
      ["Per joint", "±25°"],
      ["Joints", "15"],
    ],
  },
  {
    title: "Distributed Curl",
    icon: "Layers",
    body: "Because the wire passes every joint, pulling it bends all of them together. Fifteen joints at 25° each let the tip rotate up to 375° — a full curl, like an octopus arm wrapping an object.",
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
    title: "Pull one wire",
    body: "The operator pulls one wire end by hand at the base.",
  },
  {
    n: "02",
    title: "That side shortens",
    body: "The wire path along that side gets shorter, closing every joint on that side.",
  },
  {
    n: "03",
    title: "Other wire pays out",
    body: "The opposite wire is let out by the same amount so the arm can curl freely.",
  },
  {
    n: "04",
    title: "Joints hit their stops",
    body: "Each joint bends until it reaches its ±25° limit. At full pull the arm is fully curled.",
  },
  {
    n: "05",
    title: "Reverse to bend back",
    body: "Release, then pull the opposite wire to curl the arm the other way.",
  },
];

export const OPERATION_PARTS = [
  {
    name: "Upper / lower wires",
    role: "Actuation",
    detail: "Two wires, one along each side of the arm",
    icon: "Cable",
  },
  {
    name: "Segment guide holes",
    role: "Routing",
    detail:
      "One per side on every segment, keeping the wire at a fixed offset",
    icon: "Crosshair",
  },
  {
    name: "End cap",
    role: "Termination",
    detail: "Both wires hook to the end cap at segment 15, which prevents slipping",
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
    detail: "Holds the arm and lets both wires exit to the operator",
    icon: "Box",
  },
  {
    name: "Operator",
    role: "Input",
    detail: "Pulls the wires by hand",
    icon: "Hand",
  },
];

/* ------------------------- DEVELOPMENT ------------------------- */
export const SPEC_CARDS = [
  {
    label: "Joint Limit",
    value: "±25",
    unit: "° / seg",
    note: "Every segment, both directions",
    icon: "Spline",
  },
  {
    label: "Segments",
    value: "15",
    unit: "",
    note: "Scaled links on hinge pins",
    icon: "Layers",
  },
  {
    label: "Max Tip Rotation",
    value: "±375",
    unit: "°",
    note: "Calculated: 15 × 25°",
    icon: "RotateCcw",
  },
  {
    label: "Print Infill",
    value: "15",
    unit: "%",
    note: "To limit weight and torque",
    icon: "Box",
  },
  {
    label: "Print Time",
    value: "4:50",
    unit: "h:m",
    note: "Slicer estimate, 108 g filament",
    icon: "Timer",
  },
  {
    label: "Budget",
    value: "$50",
    unit: "",
    note: "Plus UConn-supplied PLA",
    icon: "Wallet",
  },
];

export const STAGES = [
  {
    title: "Research",
    body: "We looked at products already on the market that could accomplish our goal, then split up to work on separate designs in Onshape.",
  },
  {
    title: "One link, scaled",
    body: "With one link designed, we used Onshape's assembly tools to scale and connect copies into a full tentacle.",
  },
  {
    title: "Two competing designs",
    body: "One prototype used pin hinges and the other a slot-socket joint. We chose the hinge pin and kept the best of the other design: a maximum joint angle that prevents a limp tentacle.",
  },
  {
    title: "Printing",
    body: "The hinge overhangs needed tree supports. We kept infill at 15% to limit weight, material and the torque needed to move the tentacle.",
  },
  {
    title: "Fixing the pins",
    body: "On the smaller links the printed pins were so thin that they were likely to snap. We swapped in nails that fit and secured them with a little PLA from a 3D pen.",
  },
  {
    title: "Winch attempt",
    body: "We ran out of time to get an Arduino and servo to winch the wires. We considered a drill as a temporary motor, but it was difficult to control and hard to reset.",
  },
];

export const LEARNED = [
  "3D printing: almost every part was printed, and many took several iterations, tighter tolerances and reprints.",
  "CAD: it was the basis of our whole design and is integral to many engineering careers.",
  "Adapting: we dealt with setbacks and still produced the best design we could.",
  "Teamwork: we split the project into its parts and worked as one unit to bring them together.",
];

export const FUTURE = [
  "Develop the winch so the tentacle is robotically controlled and can move on its own.",
  "Use a higher-torque servo, or two stepper motors with driver boards for finer control.",
  "Add motion tracking so the tentacle follows hand movements.",
  "Redesign each link without overhangs so it prints without supports.",
];

export const GALLERY = [
  // Files live in /public/media. `type: 'image' | 'video'`.
  // `light: true` puts the image on a white tile (for CAD renders with white backgrounds).
  // An entry without `src` shows a "pending" placeholder tile.
  {
    fig: "6.1",
    caption:
      "Final prototype — all links set on pins, with wire hooked to the end cap",
    type: "image",
    src: "/media/final-prototype.jpg",
  },
  {
    fig: "6.2",
    caption: "CAD — arm straight (neutral), 15 segments",
    type: "image",
    src: "/media/arm-straight.png",
    light: true,
  },
  {
    fig: "6.3",
    caption: "CAD — arm fully curled at the joint limits",
    type: "image",
    src: "/media/arm-curled-full.png",
    light: true,
  },
  {
    fig: "6.4",
    caption: "CAD — hinge-segment version, arm part-way through a curl",
    type: "image",
    src: "/media/arm-curled-partial.png",
    light: true,
  },
  {
    fig: "6.5",
    caption: "CAD — hexagonal-segment version, first prototype, curled",
    type: "image",
    src: "/media/hex-segment-concept.png",
    light: true,
  },
  {
    fig: "6.6",
    caption: "Sliced links and hinge pins — duplicate pins in case of breakage (4 h 50 m, 108 g filament)",
    type: "image",
    src: "/media/print-plate-slicer.png",
  },
];

/* ------------------------ TEAM & DOCUMENTATION ------------------------ */
export const TEAM = [
  {
    name: "Andrew Zinzi",
    discipline: "Computer Science and Engineering",
    initials: "AZ",
    roles: ["CAD Design", "Concept Prototyping"],
  },
  {
    name: "David Yonce",
    discipline: "Biomedical Engineering",
    initials: "DY",
    roles: ["Prototype CAD Design", "CAD Support"],
  },
  {
    name: "Elijah Aparicio",
    discipline: "Environmental Engineering",
    initials: "EA",
    roles: ["Prototype Winch Housing", "Final Base Design"],
  },
  {
    name: "Gavin Cannizzaro",
    discipline: "Mechanical Engineering",
    initials: "GC",
    roles: ["Prototyping Linkage Pieces CAD", "End Cap Design", "Manufacturing Assistant"],
  },
  {
    name: "Matt Saam",
    discipline: "Robotics Engineering",
    initials: "MS",
    roles: ["Winch Design", "Manufacturing and Assembly Lead"],
  },
];

export const TEAM_PHOTO = {
  src: "/media/team.jpg",
  caption: "Left to right: Andrew, David, Gavin, Eli, Matthew",
};

// `supplied: true` items were provided by UConn and don't count toward the total.
export const BUDGET = [
  { item: "Arduino Uno", note: "Future use", cost: 20 },
  { item: "High Torque Continuous Servo", note: "Future use", cost: 30 },
  {
    item: "PLA Filament",
    note: "UConn supplied (estimate)",
    cost: 5,
    supplied: true,
  },
];
