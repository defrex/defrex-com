'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, type ReactNode } from 'react'

// Tune the effect here. Distances are in ems of the hovered text, so small
// links get a small lens.
const reach = { x: 2.6, y: 1.5 } // how far the warp spreads past the word
const linesReach = 0.3 // how far the scanlines do
const zoom = 0.12 // furthest the bulge pushes outward
const split = 0.024 // how far red and blue part from green
const sweepSplit = 0.03 // added while the band passes
const restingLines = 0.55 // scanline opacity at rest; full while the band passes
const tear = 0.16 // sideways shifts inside the passing band
const bandHeight = 0.75
// The band crosses the word at these times, in seconds after hover starts.
const sweeps = [0.05, 2.6]
const sweepTime = 0.85
// Spring stiffness: lower is slower and softer.
const easeIn = 10
const easeOut = 8
const glide = 14 // moving from one link to the next

const mapWidth = 512
const mapHeight = 256

type Shift = (u: number, v: number, row: number) => [x: number, y: number]

// An image whose red and green say how far to shift each pixel in x and y,
// from -1 to 1. It fades to neutral gray at the rim, so there is no edge.
function drawMap(shift: Shift) {
  const canvas = document.createElement('canvas')
  canvas.width = mapWidth
  canvas.height = mapHeight
  const context = canvas.getContext('2d')
  if (!context) return ''
  const image = context.createImageData(mapWidth, mapHeight)
  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const u = ((x + 0.5) / mapWidth) * 2 - 1
      const v = ((y + 0.5) / mapHeight) * 2 - 1
      // Flatter across than down, to stay strong along the whole word.
      const fade = (1 - u ** 4) ** 3 * (1 - v ** 2) ** 2
      const [dx, dy] = shift(u, v, y)
      const i = (y * mapWidth + x) * 4
      image.data[i] = 128 + dx * fade * 127
      image.data[i + 1] = 128 + dy * fade * 127
      image.data[i + 2] = 128
      image.data[i + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

// Random sideways shifts from -1 to 1, held for several rows at a time.
function drawTears() {
  const tears: number[] = []
  while (tears.length < mapHeight) {
    const size = Math.random() < 0.35 ? 1 : 0.4
    const tear = (Math.random() * 2 - 1) * size
    const rows = 10 + Math.floor(Math.random() * 28)
    for (let i = 0; i < rows; i++) tears.push(tear)
  }
  return tears
}

// Starts and stops gently. Damping below 1 lets it overshoot a little.
class Spring {
  value = 0
  private velocity = 0

  step(target: number, stiffness: number, seconds: number, damping = 1) {
    const pull = stiffness * stiffness * (target - this.value)
    const drag = 2 * damping * stiffness * this.velocity
    this.velocity += (pull - drag) * seconds
    this.value += this.velocity * seconds
  }

  jump(target: number) {
    this.value = target
    this.velocity = 0
  }

  near(target: number, distance: number) {
    return (
      Math.abs(target - this.value) < distance &&
      Math.abs(this.velocity) < distance * 10
    )
  }
}

// Where the band is, from 0 above the word to 1 below it, and how strong.
function sweepAt(seconds: number) {
  const start = sweeps.findLast((time) => seconds >= time) ?? sweeps[0]
  const t = Math.min(1, Math.max(0, (seconds - start) / sweepTime))
  return { position: t * t * (3 - 2 * t), amount: Math.sin(Math.PI * t) }
}
const lastSweepEnd = Math.max(...sweeps) + sweepTime

/** Marks the hovered or focused link by warping the page around its text. */
export function TypeLens({ children }: { children: ReactNode }) {
  const path = usePathname()
  const root = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const lines = useRef<HTMLDivElement>(null)
  const filter = useRef<SVGFilterElement>(null)
  const release = useRef(() => {})

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const strength = new Spring()
    const colors = new Spring()
    const box = {
      x: new Spring(),
      y: new Spring(),
      width: new Spring(),
      height: new Spring(),
      em: new Spring(),
    }
    const sides = Object.keys(box) as (keyof typeof box)[]
    let hovered: Element | null = null
    let focused: Element | null = null
    let frame = 0
    let last = 0
    let current: Element | null = null
    let started = 0

    const bands = drawTears()
    const maps = {
      // These bring the strongest part of the bulge to about 1.
      bulge: drawMap((u, v) => [-u * 1.4, -v * 3.4]),
      band: drawMap((_u, _v, row) => [bands[row], 0]),
      split: drawMap(() => [1, 0]),
    }
    const image = (name: keyof typeof maps) =>
      filter.current?.querySelector(`feImage[result="${name}-lens"]`)
    for (const name of ['bulge', 'band', 'split'] as const)
      image(name)?.setAttribute('href', maps[name])

    // The box around the link's text, relative to the page.
    function measure(link: Element): Record<keyof typeof box, number> {
      const title = link.querySelector('.type-title') ?? link
      const range = document.createRange()
      range.selectNodeContents(title)
      const text = range.getBoundingClientRect()
      const origin = root.current!.getBoundingClientRect()
      const em = parseFloat(getComputedStyle(title).fontSize)
      return {
        x: text.left - origin.left,
        y: text.top - origin.top,
        width: text.width,
        height: text.height,
        em,
      }
    }

    function draw(now: number) {
      frame = 0
      if (!root.current || !page.current || !lines.current || !filter.current)
        return
      const seconds = Math.min((now - last) / 1000, 1 / 30)
      last = now

      const link = hovered ?? focused
      if (link !== current) {
        current = link
        started = now
      }
      const age = (now - started) / 1000
      const goal = link ? 1 : 0
      let settled = true
      if (link) {
        const target = measure(link)
        const hidden = strength.value < 0.02
        for (const side of sides) {
          if (hidden || reduced.matches) box[side].jump(target[side])
          else box[side].step(target[side], glide, seconds)
          if (!box[side].near(target[side], 0.2)) settled = false
        }
      }
      if (reduced.matches) {
        strength.jump(goal)
        colors.jump(goal)
      } else {
        strength.step(goal, link ? easeIn : easeOut, seconds)
        // Color runs slightly ahead of the bulge and springs back into place.
        colors.step(goal, link ? 13 : 10, seconds, link ? 0.5 : 1)
        if (link && age < lastSweepEnd) settled = false
      }
      if (!strength.near(goal, 0.004) || !colors.near(goal, 0.004))
        settled = false
      if (settled) {
        strength.jump(goal)
        colors.jump(goal)
      }

      const em = box.em.value
      const place = (
        element: Element | null | undefined,
        left: number,
        top: number,
        width: number,
        height: number,
      ) => {
        element?.setAttribute('x', String(left))
        element?.setAttribute('y', String(top))
        element?.setAttribute('width', String(width))
        element?.setAttribute('height', String(height))
      }
      const left = box.x.value - reach.x * em
      const top = box.y.value - reach.y * em
      const width = box.width.value + reach.x * em * 2
      const height = box.height.value + reach.y * em * 2
      const sweep =
        link && !reduced.matches ? sweepAt(age) : { position: 0, amount: 0 }
      const band = bandHeight * em
      place(image('bulge'), left, top, width, height)
      place(image('split'), left, top, width, height)
      place(
        image('band'),
        left,
        box.y.value - band / 2 + box.height.value * sweep.position,
        width,
        band,
      )

      const [bulge, tears, red, blue] =
        filter.current.querySelectorAll('feDisplacementMap')
      // A map value spans half the scale in each direction.
      const bend = (element: Element, ems: number) =>
        element.setAttribute('scale', String(ems * em * 2))
      const parted = (split + sweepSplit * sweep.amount) * colors.value
      bend(bulge, zoom * strength.value)
      bend(tears, tear * sweep.amount * strength.value)
      bend(red, parted)
      bend(blue, -parted)
      const visible = strength.value > 0 || colors.value > 0
      page.current.style.filter = visible ? 'url(#type-lens)' : ''

      const rim = linesReach * em
      Object.assign(lines.current.style, {
        transform: `translate(${box.x.value - rim}px, ${box.y.value - rim}px)`,
        width: `${box.width.value + rim * 2}px`,
        height: `${box.height.value + rim * 2}px`,
        fontSize: `${em}px`,
        opacity:
          strength.value * (restingLines + (1 - restingLines) * sweep.amount),
      })
      if (!settled) frame = requestAnimationFrame(draw)
    }

    function wake() {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
    function linkAt(event: Event) {
      const { target } = event
      if (!(target instanceof Element)) return null
      const link = target.closest('a')
      return link && page.current?.contains(link) ? link : null
    }
    function hover(event: PointerEvent) {
      const link = event.pointerType === 'touch' ? null : linkAt(event)
      if (link === hovered) return
      hovered = link
      wake()
    }
    function leave() {
      hovered = null
      wake()
    }
    function focus(event: FocusEvent) {
      const link = linkAt(event)
      focused = link?.matches(':focus-visible') ? link : null
      wake()
    }
    function blur() {
      focused = null
      wake()
    }
    release.current = () => {
      hovered = focused = null
      wake()
    }

    document.addEventListener('pointerover', hover)
    document.documentElement.addEventListener('pointerleave', leave)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', blur)
    window.addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointerover', hover)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', blur)
      window.removeEventListener('resize', wake)
    }
  }, [])

  // The link that was followed may be gone from the new page.
  useEffect(() => release.current(), [path])

  return (
    <div ref={root} className="type-root">
      <div ref={page} className="type-design">
        {children}
      </div>
      <div ref={lines} aria-hidden className="type-scanlines" />
      <svg aria-hidden className="type-filter" width="0" height="0">
        <filter
          ref={filter}
          id="type-lens"
          x="0"
          y="0"
          width="100%"
          height="100%"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodColor="rgb(128 128 128)" result="neutral" />
          <feImage preserveAspectRatio="none" result="bulge-lens" />
          <feMerge result="bulge-map">
            <feMergeNode in="neutral" />
            <feMergeNode in="bulge-lens" />
          </feMerge>
          <feImage preserveAspectRatio="none" result="band-lens" />
          <feMerge result="band-map">
            <feMergeNode in="neutral" />
            <feMergeNode in="band-lens" />
          </feMerge>
          <feImage preserveAspectRatio="none" result="split-lens" />
          <feMerge result="split-map">
            <feMergeNode in="neutral" />
            <feMergeNode in="split-lens" />
          </feMerge>

          <feDisplacementMap
            in="SourceGraphic"
            in2="bulge-map"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feDisplacementMap
            in2="band-map"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
            result="bent"
          />
          <feDisplacementMap
            in="bent"
            in2="split-map"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feColorMatrix
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="red"
          />
          <feDisplacementMap
            in="bent"
            in2="split-map"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feColorMatrix
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blue"
          />
          <feColorMatrix
            in="bent"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="green"
          />
          <feBlend in="red" in2="green" mode="screen" result="red-green" />
          <feBlend in="red-green" in2="blue" mode="screen" />
        </filter>
      </svg>
    </div>
  )
}
