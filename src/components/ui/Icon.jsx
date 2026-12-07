import {
  Activity,
  Cable,
  CircuitBoard,
  Droplets,
  Gauge,
  Layers,
  Microchip,
  Move3d,
  Repeat,
  RotateCcw,
  Spline,
  Timer,
  Waves,
  Zap,
} from 'lucide-react'

/* Lets data files reference Lucide icons by name (string). */
const ICONS = { Activity, Cable, CircuitBoard, Droplets, Gauge, Layers, Microchip, Move3d, Repeat, RotateCcw, Spline, Timer, Waves, Zap }

export default function Icon({ name, ...props }) {
  const Cmp = ICONS[name] ?? Activity
  return <Cmp {...props} />
}
