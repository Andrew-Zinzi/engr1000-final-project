# engr1000-final-project

Project website for our ENGR 1000 final design project: a **biomimetic soft robotic arm** inspired by the octopus. It has 15 segments, each bending up to **±25°**, and is operated by hand with two strings that run along both sides to the top segment.

Built with React + Vite, Tailwind CSS v4 and Lucide icons. It's styled like a blueprint / CAD drawing sheet.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run lint
```

## Structure

```
src/
├── App.jsx                    # page composition
├── main.jsx
├── index.css                  # Tailwind v4 theme tokens, blueprint grid, frames, slider
├── data/
│   └── projectData.js         # ← ALL content & numbers live here
└── components/
    ├── Header.jsx             # nav + hero + CAD title block           (01)
    ├── ArmSimulator.jsx       # interactive kinematic SVG simulator    (02)
    ├── Abstract.jsx           # executive summary                       (03)
    ├── MechanicalDesign.jsx   # anatomy, joint detail, materials         (04)
    ├── ControlSystems.jsx     # string routing + how the arm is operated (05)
    ├── TestingData.jsx        # spec cards, charts, media gallery       (06)
    ├── TeamDocs.jsx           # team, collapsible BOM, CAD, repo link   (07)
    ├── Footer.jsx
    └── ui/
        ├── Blueprint.jsx      # Panel, Section, RegMarks, StatusBadge, SpecRow
        ├── Chart.jsx          # dependency-free SVG line/dot chart with tooltips
        └── Icon.jsx           # Lucide-by-name lookup for data files
```

## Tailwind configuration

This project uses **Tailwind CSS v4**, which is configured in CSS instead of a `tailwind.config.js` file. The theme tokens are in the `@theme` block at the top of `src/index.css`. Examples: `bg-navy-950`, `text-neon`, `text-electric`, `font-mono`. The `@tailwindcss/vite` plugin is registered in `vite.config.js`.

## Editing content

Everything shown on the site comes from `src/data/projectData.js`.

- Values marked `// PLACEHOLDER` are representative numbers. **Replace them with measured results before presenting.**
- **Test charts:** paste your logged data into `ANGLE_VS_PULL`, `SEGMENT_ANGLES` and `REPEATABILITY`.
- **Gallery:** put images or videos in `public/media/`, then add `src: '/media/file.jpg'` to the matching `GALLERY` entry.
- **CAD downloads:** point each `CAD_FILES[].href` at a file in `public/cad/` or in the repo.
- **Team / BOM:** edit `TEAM` and `BOM`. Totals are calculated automatically.

## Simulator model

Every one of the 15 joints bends by the same angle φ, limited to ±25°, so the tip rotates N × φ (up to ±375°). Segments get shorter toward the tip (`ARM.lengthTaper`), so a full curl draws as a spiral.

String pull is estimated as ΔL ≈ Σ rᵢ × φ, where rᵢ is the string's distance from the centreline at joint i (`ARM.stringOffsetBaseMm` → `ARM.stringOffsetTipMm`). Measure these on your arm and update them.
