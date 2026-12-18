import {
  ChartNoAxesGantt,
  ChartNoAxesColumn,
  TreeDeciduous,
  Coins,
  Split,
  Flame,
  Dices,
  BrainCircuit,
  Orbit,
  Atom,
  Eye,
} from 'lucide-react'

// Display order is independent of each door's texture and relief index.
export const themes = [
  ['Autobuild', '#80d7ce', ChartNoAxesGantt, 10],
  ['Vizier', '#d3a2ff', ChartNoAxesColumn, 0],
  ['Abiogenesis.fun', '#58eacf', TreeDeciduous, 1],
  ['Spendwell', '#ffc571', Coins, 2],
  ['free-will', '#8bcaff', Split, 3],
  ['burn-damage', '#ff9062', Flame, 4],
  ['Dicetribution', '#f999cf', Dices, 5],
  ['Neuroevolution', '#abed79', BrainCircuit, 6],
  ['normativity', '#9eacff', Orbit, 7],
  ['maxwells-demon-is-you', '#ff8fa8', Atom, 8],
  ['first-know-all-you-believe-is-wrong', '#ffdc98', Eye, 9],
] as const
export function theme(id: string) {
  const match = themes.findIndex((t) => t[0] === id)
  const order = match < 0 ? themes.length : match
  // Unstyled posts need both a door and an existing room panorama.
  const [, color, Icon, index] =
    themes[order] ?? themes.find(([key]) => key === 'free-will')!
  return { order, index, color, Icon, image: '/hall/room-' + index + '.webp' }
}
export type Entry = {
  title: string
  id: string
  description: string
  href: string
  year: number
}
