'use client'

import { themeStorageKey } from '@/lib/designs'
import type { MouseEvent } from 'react'

function toggleTheme() {
  const root = document.documentElement
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  const system = matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
  root.dataset.theme = theme
  try {
    // Choosing what the system already uses goes back to following it.
    if (theme === system) localStorage.removeItem(themeStorageKey)
    else localStorage.setItem(themeStorageKey, theme)
  } catch {
    // Storage can be blocked. The choice still holds until the next load.
  }
}

/** The dot of the j, which doubles as the light switch. */
export function ThemeDot() {
  function press(event: MouseEvent<HTMLButtonElement>) {
    if (
      !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      toggleTheme()
      return
    }
    const dot = event.currentTarget.getBoundingClientRect()
    const x = dot.left + dot.width / 2
    const y = dot.top + dot.height / 2
    const reach = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )
    // The new theme spreads out from the dot.
    document.startViewTransition(toggleTheme).ready.then(
      () =>
        document.documentElement.animate(
          {
            clipPath: [
              `circle(${dot.width / 2}px at ${x}px ${y}px)`,
              `circle(${reach}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 750,
            easing: 'cubic-bezier(0.65, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      // Skipped, for example by a second press. The theme has still changed.
      () => {},
    )
  }

  return (
    <button
      type="button"
      className="type-dot"
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      onClick={press}
    />
  )
}
