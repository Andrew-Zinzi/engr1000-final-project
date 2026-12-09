# engr1000-final-project

Project website for **Articulating Octopus Tentacle**, our ENGR1000 project (Group 67, UConn). The tentacle has 15 3D-printed segments, each bending up to **±25°**, and is worked by hand with two metal wires that run along both sides to an end cap.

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
    ├── ControlSystems.jsx     # wire routing + how the arm is operated (05)
    ├── Development.jsx        # spec cards, stages, lessons, future work (06)
    ├── Gallery.jsx            # image grid with full-size viewer
    ├── TeamDocs.jsx           # team, budget, repo link        (07)
    ├── Footer.jsx
    └── ui/
        ├── Blueprint.jsx      # Panel, Section, RegMarks, StatusBadge, SpecRow
        └── Icon.jsx           # Lucide-by-name lookup for data files
```

## Tailwind configuration

This project uses **Tailwind CSS v4**, which is configured in CSS instead of a `tailwind.config.js` file. The theme tokens are in the `@theme` block at the top of `src/index.css`. Examples: `bg-navy-950`, `text-neon`, `text-electric`, `font-mono`. The `@tailwindcss/vite` plugin is registered in `vite.config.js`.

## Editing content

Everything shown on the site comes from `src/data/projectData.js`.

- Content follows the project poster. Values marked `// PLACEHOLDER` are model estimates for the simulator, not measurements.
- **Gallery:** put images or videos in `public/media/`, then add `src: '/media/file.jpg'` to the matching `GALLERY` entry.
- **Team / budget:** edit `TEAM` and `BUDGET`. The total is calculated automatically.

## Simulator model

Every one of the 15 joints bends by the same angle φ, limited to ±25°, so the tip rotates N × φ (up to ±375°). Segments get shorter toward the tip (`ARM.lengthTaper`), so a full curl draws as a spiral.

Wire pull is estimated as ΔL ≈ Σ rᵢ × φ, where rᵢ is the wire's distance from the centreline at joint i (`ARM.wireOffsetBaseMm` → `ARM.wireOffsetTipMm`). Measure these on your arm and update them.
