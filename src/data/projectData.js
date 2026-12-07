/* =====================================================================
   PROJECT DATA — single source of truth for every section of the site.
   Edit values here; components read from this file.

   ⚠ Values marked `// PLACEHOLDER` are representative numbers so the
   layout renders. Replace them with your measured bench-test results
   before presenting. Only the ±25° max bending angle is a confirmed spec.
   ===================================================================== */

export const PROJECT = {
  id: 'ENGR-1000-OCTOPUS',
  title: 'Biomimetic Soft Robotic Arm',
  subtitle: 'A cephalopod-inspired muscular hydrostat actuator',
  status: 'PROTOTYPE V2.1 - ACTIVE',
  revision: 'REV C',
  course: 'ENGR 1000 — Final Design Project',
  term: 'FALL 2026',
  repoName: 'engr1000-final-project',
  repoUrl: 'https://github.com/Andrew-Zinzi/engr1000-final-project',
}

export const NAV_LINKS = [
  { id: 'simulator', label: 'Simulator', code: '02' },
  { id: 'abstract', label: 'Abstract', code: '03' },
  { id: 'mechanical', label: 'Mechanical', code: '04' },
  { id: 'controls', label: 'Controls', code: '05' },
  { id: 'testing', label: 'Testing', code: '06' },
  { id: 'team', label: 'Team & Docs', code: '07' },
]

/* ------------------------- KINEMATIC MODEL ------------------------- */
export const ARM = {
  maxAngle: 25, // deg — validated bi-directional limit
  lengthMm: 240, // PLACEHOLDER — active arm length
  segments: 10, // number of drawn segments in the simulator
  kPaPerDeg: 2.4, // PLACEHOLDER — chamber pressure gain (≈60 kPa at 25°)
  tendonNPerDeg: 0.18, // PLACEHOLDER — antagonist tendon tension gain
}

/* Clickable anatomy regions in the simulator. `segments` = indices of drawn segments. */
export const ARM_REGIONS = {
  base: {
    key: 'base',
    tag: 'A',
    name: 'Base Mount',
    partNo: 'OCT-100',
    segments: [0, 1],
    material: 'PLA (rigid) + Dragon Skin 20 transition collar',
    summary:
      'Rigid 3D-printed mounting flange that anchors the soft body, routes the pneumatic/hydraulic supply lines and terminates the antagonist tendons. A stiffer silicone collar blends the rigid-to-soft transition to stop tearing at the root.',
    specs: [
      ['Interface', '4× M3 bolt pattern, Ø40 mm'],
      ['Supply ports', '2× 4 mm barbed (Chamber A / B)'],
      ['Tendon anchors', '2× PTFE-lined guide holes'],
      ['Shore hardness', '20A collar'],
    ],
  },
  mid: {
    key: 'mid',
    tag: 'B',
    name: 'Mid-Segment Hydrostat Chambers',
    partNo: 'OCT-200',
    segments: [2, 3, 4, 5, 6, 7],
    material: 'Ecoflex 00-30 body, TPU 95A strain-limiting layer',
    summary:
      'The working section. Two antagonistic fluid chamber rows run along the dorsal (A) and ventral (B) faces. Like an octopus arm, the volume stays constant: pressurising one row elongates that face and bends the arm toward the opposite side, while the inextensible centre layer sets the neutral axis.',
    specs: [
      ['Chambers', '6 per side, in series'],
      ['Wall thickness', '1.5 mm (PLACEHOLDER)'],
      ['Working pressure', '0 – 60 kPa'],
      ['Stiffening', 'Co-pressurisation of A + B'],
    ],
  },
  tip: {
    key: 'tip',
    tag: 'C',
    name: 'Distal Tip',
    partNo: 'OCT-300',
    segments: [8, 9],
    material: 'Ecoflex 00-30, tapered, micro-suction texture',
    summary:
      'Tapered, highly compliant end effector. The reduced cross-section concentrates curvature at the tip, and the textured underside gives passive grip on curved objects — echoing octopus sucker placement.',
    specs: [
      ['Taper ratio', '3.2 : 1 (base Ø : tip Ø)'],
      ['Tip mass', '≈ 6 g (PLACEHOLDER)'],
      ['Sensors', 'Flex sensor terminus / IMU pad'],
      ['Contact', 'Passive conformal grip'],
    ],
  },
}

/* -------------------------- MECHANICAL --------------------------- */
export const MATERIALS = [
  { name: 'Ecoflex 00-30', role: 'Main actuator body', shore: '00-30', elong: '900%', note: 'High stretch, low stiffness' },
  { name: 'Dragon Skin 20', role: 'Base collar / transition', shore: '20A', elong: '620%', note: 'Tear-resistant root' },
  { name: 'TPU 95A (FDM)', role: 'Strain-limiting spine', shore: '95A', elong: '≈ 50%', note: 'Inextensible neutral axis' },
  { name: 'PLA', role: 'Base mount & casting molds', shore: '—', elong: '< 10%', note: 'Rigid, easy to print' },
]

export const ACTUATION_MODES = [
  {
    title: 'Fluidic Chambers',
    icon: 'Droplets',
    body: 'Antagonistic chamber rows (A dorsal / B ventral) inflate to create differential elongation and smooth constant-curvature bending.',
    stats: [['Medium', 'Air (water-ready)'], ['Range', '0 – 60 kPa']],
  },
  {
    title: 'Antagonist Tendons',
    icon: 'Cable',
    body: 'Two braided-nylon tendons in PTFE sleeves mirror the longitudinal muscles, adding fast trim and holding pose when the supply is off.',
    stats: [['Line', '0.5 mm braided'], ['Drive', 'Micro servo spool']],
  },
  {
    title: 'Variable Stiffness',
    icon: 'Layers',
    body: 'Co-pressurising both chambers raises internal pressure without changing angle, stiffening the arm — the hydrostat trick octopuses use to form temporary “joints”.',
    stats: [['Mode', 'Co-contraction'], ['Gain', '≈ 2× stiffness']],
  },
]

/* ----------------------------- CONTROLS ----------------------------- */
export const HARDWARE = [
  { name: 'ESP32-WROOM-32', role: 'Main controller', detail: '240 MHz dual-core, Wi-Fi telemetry, 12-bit ADC', icon: 'Microchip' },
  { name: 'Arduino Nano', role: 'Prototype / bench I/O', detail: 'Early-revision controller and sensor test bed', icon: 'CircuitBoard' },
  { name: 'Pressure Transducers', role: 'Chamber feedback', detail: '0 – 100 kPa analog, one per chamber row', icon: 'Gauge' },
  { name: 'Flex Sensor 4.5″', role: 'Curvature feedback', detail: 'Resistive bend sensor along the spine', icon: 'Activity' },
  { name: 'Diaphragm Pump + Solenoids', role: 'Actuation', detail: '12 V pump, 3/2-way valves for inflate / vent', icon: 'Waves' },
  { name: 'MOSFET Driver Board', role: 'Power stage', detail: 'Logic-level PWM switching for pump and valves', icon: 'Zap' },
]

export const CONTROL_LOOP_CODE = `// Closed-loop bend control @ 100 Hz (ESP32)
float setpoint = 0.0;          // deg, from UI / serial
const float Kp = 1.8, Ki = 0.4, Kd = 0.05;

void loop() {
  float theta = readFlexAngle();        // sensor fusion: flex + IMU
  float err   = setpoint - theta;
  integ      += err * DT;
  float u     = Kp*err + Ki*integ + Kd*(err - prevErr)/DT;
  prevErr     = err;

  // u > 0 → pressurise ventral (B), vent dorsal (A)
  driveChamber(CH_B, constrain( u, 0, 60));  // kPa target
  driveChamber(CH_A, constrain(-u, 0, 60));
  delay(10);
}`

/* --------------------------- TEST DATA ----------------------------
   PLACEHOLDER curves generated from a simple model. Replace the arrays
   with numbers from your test log (CSV → paste here).
   ------------------------------------------------------------------ */
export const SPEC_CARDS = [
  { label: 'Max Bending Angle', value: '±25', unit: '°', note: 'Bi-directional, validated', verified: true, icon: 'Spline' },
  { label: 'Repeatability', value: '±0.7', unit: '°', note: 'Max deviation, 10 trials / direction', icon: 'Repeat' }, // PLACEHOLDER
  { label: 'Response Time (t₉₀)', value: '0.30', unit: 's', note: '0 → 25° step input', icon: 'Timer' }, // PLACEHOLDER
  { label: 'Actuation Pressure', value: '60', unit: 'kPa', note: 'At full deflection', icon: 'Gauge' }, // PLACEHOLDER
  { label: 'Tip Displacement', value: '52', unit: 'mm', note: 'At ±25°, 240 mm arm', icon: 'Move3d' },
  { label: 'Cycle Endurance', value: '500+', unit: 'cyc', note: 'No leaks observed', icon: 'RotateCcw' }, // PLACEHOLDER
]

// Angle vs. differential pressure (loading / unloading → hysteresis)
const pressures = Array.from({ length: 13 }, (_, i) => -60 + i * 10)
export const ANGLE_VS_PRESSURE = {
  loading: pressures.map((p) => ({ x: p, y: +(25 * Math.sin((p / 60) * (Math.PI / 2))).toFixed(1) })),
  unloading: pressures.map((p) => ({
    x: p,
    y: +(25 * Math.sin((p / 60) * (Math.PI / 2)) + 1.6 * Math.cos((p / 60) * (Math.PI / 2)) * Math.sign(p || 1)).toFixed(1),
  })),
}

// Repeatability: measured tip angle over 10 trials each direction
export const REPEATABILITY = {
  positive: [25.3, 24.6, 25.1, 24.9, 25.6, 24.4, 25.0, 25.2, 24.7, 25.1],
  negative: [-24.8, -25.4, -24.5, -25.1, -25.7, -24.9, -25.2, -24.6, -25.0, -25.3],
}

// Step response 0 → 25° (first-order + small overshoot model)
export const STEP_RESPONSE = Array.from({ length: 41 }, (_, i) => {
  const t = i * 0.05
  const y = 25 * (1 - Math.exp(-t / 0.18) * Math.cos(4 * t))
  return { x: +t.toFixed(2), y: +Math.max(0, y).toFixed(2) }
})

export const GALLERY = [
  // Add `src: '/media/your-photo.jpg'` (file in /public/media) and `type: 'image' | 'video'`
  { fig: '6.4', caption: 'Bench test rig with protractor backplate', type: 'image' },
  { fig: '6.5', caption: '+25° full deflection, Chamber B pressurised', type: 'image' },
  { fig: '6.6', caption: '−25° full deflection, Chamber A pressurised', type: 'image' },
  { fig: '6.7', caption: 'Sweep test −25° ↔ +25° (slow motion)', type: 'video' },
  { fig: '6.8', caption: 'Silicone casting — 3-part PLA mold', type: 'image' },
  { fig: '6.9', caption: 'Grasp demo: conformal wrap on cylinder', type: 'video' },
]

/* ------------------------ TEAM & DOCUMENTATION ------------------------ */
export const TEAM = [
  // PLACEHOLDER — replace with real names / roles
  { name: 'Team Member 01', role: 'Project Lead / Systems Integration', discipline: 'Mechanical Engineering', initials: 'TM1' },
  { name: 'Team Member 02', role: 'Soft Body Design & Casting', discipline: 'Biomedical Engineering', initials: 'TM2' },
  { name: 'Team Member 03', role: 'Embedded Controls & Firmware', discipline: 'Electrical Engineering', initials: 'TM3' },
  { name: 'Team Member 04', role: 'Testing, Data & Documentation', discipline: 'Computer Engineering', initials: 'TM4' },
]

export const BOM = [
  // PLACEHOLDER costs — update with your receipts
  { item: 'Ecoflex 00-30 trial kit', part: 'SO-EF0030', qty: 1, unit: 34.99, category: 'Material' },
  { item: 'Dragon Skin 20 trial kit', part: 'SO-DS20', qty: 1, unit: 39.99, category: 'Material' },
  { item: 'TPU 95A filament (250 g)', part: 'FIL-TPU95', qty: 1, unit: 12.0, category: 'Material' },
  { item: 'PLA filament (molds & mount)', part: 'FIL-PLA', qty: 1, unit: 18.0, category: 'Material' },
  { item: 'ESP32-WROOM-32 dev board', part: 'ESP32-DEVKITC', qty: 1, unit: 9.95, category: 'Electronics' },
  { item: 'Mini diaphragm air pump 12 V', part: 'PMP-12V-370', qty: 1, unit: 11.5, category: 'Pneumatics' },
  { item: '3/2-way solenoid valve 12 V', part: 'VLV-0520', qty: 2, unit: 6.25, category: 'Pneumatics' },
  { item: 'Analog pressure sensor 0–100 kPa', part: 'MPX5100DP', qty: 2, unit: 14.8, category: 'Sensors' },
  { item: 'Flex sensor 4.5″', part: 'SEN-08606', qty: 1, unit: 12.95, category: 'Sensors' },
  { item: 'Logic-level MOSFET driver board', part: 'IRLZ44N-4CH', qty: 1, unit: 7.99, category: 'Electronics' },
  { item: 'Silicone tubing 4 mm ID (2 m)', part: 'TUB-4MM', qty: 1, unit: 5.49, category: 'Pneumatics' },
  { item: 'Braided nylon line + PTFE sleeve', part: 'TND-05', qty: 1, unit: 6.0, category: 'Mechanical' },
  { item: '12 V 2 A power supply', part: 'PSU-12V2A', qty: 1, unit: 8.99, category: 'Electronics' },
]

export const CAD_FILES = [
  // Point `href` at files in /public/cad or in your repo once they exist
  { name: 'Full Assembly', format: 'STEP', size: '—', href: `${PROJECT.repoUrl}/tree/main/cad` },
  { name: 'Base Mount OCT-100', format: 'STL', size: '—', href: `${PROJECT.repoUrl}/tree/main/cad` },
  { name: '3-Part Casting Mold', format: 'STL', size: '—', href: `${PROJECT.repoUrl}/tree/main/cad` },
  { name: 'Fusion 360 Archive', format: 'F3D', size: '—', href: `${PROJECT.repoUrl}/tree/main/cad` },
  { name: 'Wiring Schematic', format: 'PDF', size: '—', href: `${PROJECT.repoUrl}/tree/main/docs` },
  { name: 'Firmware (ESP32)', format: 'INO', size: '—', href: `${PROJECT.repoUrl}/tree/main/firmware` },
]
