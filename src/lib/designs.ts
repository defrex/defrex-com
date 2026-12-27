// In the order the picker shows them.
export const designIds = ['particles', 'hallway', 'type'] as const
export type DesignId = (typeof designIds)[number]

// Shown to first-time visitors, and rendered into the static HTML.
export const defaultDesign: DesignId = 'hallway'
export const designStorageKey = 'design'
// Light or dark, for the designs that have both. Unset follows the system.
export const themeStorageKey = 'theme'

// Runs before first paint, so a returning visitor never sees the default
// design flash by while their choice is loading.
export const designScript = `(function () {
  var design
  try { design = localStorage.getItem(${JSON.stringify(designStorageKey)}) } catch (e) {}
  if (${JSON.stringify(designIds)}.indexOf(design) < 0) design = ${JSON.stringify(defaultDesign)}
  document.documentElement.dataset.design = design

  var system = matchMedia('(prefers-color-scheme: dark)')
  function applyTheme() {
    var theme
    try { theme = localStorage.getItem(${JSON.stringify(themeStorageKey)}) } catch (e) {}
    if (theme !== 'light' && theme !== 'dark') theme = system.matches ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
  }
  applyTheme()
  system.addEventListener('change', applyTheme)
})()`
