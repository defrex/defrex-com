'use client'

import {
  defaultDesign,
  designIds,
  designStorageKey,
  type DesignId,
} from '@/lib/designs'
import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()

// The attribute on <html> is the source of truth. CSS reads it before
// hydration, and localStorage only carries it between visits.
export function getDesign(): DesignId {
  const current = document.documentElement.dataset.design
  return designIds.find((id) => id === current) ?? defaultDesign
}

export function setDesign(design: DesignId) {
  document.documentElement.dataset.design = design
  try {
    localStorage.setItem(designStorageKey, design)
  } catch {
    // Storage can be blocked. The choice still holds until the next load.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDesign(): DesignId {
  return useSyncExternalStore(subscribe, getDesign, () => defaultDesign)
}
