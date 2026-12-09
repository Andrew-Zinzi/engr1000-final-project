import { Activity, Anchor, Box, Cable, Crosshair, Hand, Layers, RotateCcw, Spline, Timer, Wallet } from 'lucide-react'

/* Lets data files reference Lucide icons by name (string). */
const ICONS = { Activity, Anchor, Box, Cable, Crosshair, Hand, Layers, RotateCcw, Spline, Timer, Wallet }

export default function Icon({ name, ...props }) {
  const Cmp = ICONS[name] ?? Activity
  return <Cmp {...props} />
}
