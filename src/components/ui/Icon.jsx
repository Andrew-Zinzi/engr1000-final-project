import { Activity, Anchor, Box, Cable, Crosshair, Hand, Layers, Move3d, Repeat, RotateCcw, Spline } from 'lucide-react'

/* Lets data files reference Lucide icons by name (string). */
const ICONS = { Activity, Anchor, Box, Cable, Crosshair, Hand, Layers, Move3d, Repeat, RotateCcw, Spline }

export default function Icon({ name, ...props }) {
  const Cmp = ICONS[name] ?? Activity
  return <Cmp {...props} />
}
