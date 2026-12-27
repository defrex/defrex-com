'use client'

import { setDesign, useDesign } from '@/components/design/use-design'
import { designIds, type DesignId } from '@/lib/designs'
import { cn } from '@/lib/utils/cn'
import { DoorOpen, Type, Waypoints, type LucideIcon } from 'lucide-react'
import './design-picker.css'

const options: Record<DesignId, { label: string; Icon: LucideIcon }> = {
  particles: { label: 'Particles', Icon: Waypoints },
  hallway: { label: 'Hallway', Icon: DoorOpen },
  type: { label: 'Type', Icon: Type },
}

// Rendered once, outside the designs, so it stays put when they switch.
export function DesignPicker() {
  const design = useDesign()

  return (
    <div
      role="group"
      aria-label="Site design"
      data-selected={design}
      className={cn(
        'design-picker',
        'flex',
        'items-center',
        'gap-0.5',
        'rounded-full',
        'bg-zinc-800/60',
        'p-0.5',
        'backdrop-blur-md',
      )}
    >
      {designIds.map((id) => {
        const { label, Icon } = options[id]
        const active = id === design
        return (
          <button
            key={id}
            type="button"
            aria-label={`${label} design`}
            aria-pressed={active}
            title={`${label} design`}
            onClick={() => setDesign(id)}
            className={cn(
              'grid',
              'size-7',
              'cursor-pointer',
              'place-content-center',
              'rounded-full',
              'text-zinc-300',
              'transition-colors',
              'hover:text-white',
              active && 'bg-white/20 text-white',
            )}
          >
            <Icon className="size-4" />
          </button>
        )
      })}
    </div>
  )
}
