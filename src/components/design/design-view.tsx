'use client'

import { useDesign } from '@/components/design/use-design'
import type { DesignId } from '@/lib/designs'
import type { ReactNode } from 'react'

// Every design must be given, so adding one is a type error until each page
// handles it.
export function DesignView(views: Record<DesignId, ReactNode>) {
  return views[useDesign()]
}
