'use client'
import { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  Github,
  Linkedin,
  ArrowUpRight,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize,
  Minimize,
  Compass,
  Orbit,
  ArrowLeft,
} from 'lucide-react'
import { Entry, theme } from './themes'
import type { SceneControls } from './scene'
import './hall.css'

function Brand() {
  return (
    <Link className="brand" href="/">
      <Orbit size={34} strokeWidth={1.3} />
      Aron Jones
    </Link>
  )
}

export function Hall({ items }: { items: Entry[] }) {
  const router = useRouter()
  const path = usePathname()
  const currentPath = useRef(path)
  const navigation = useRef(router)
  const canvas = useRef<HTMLCanvasElement>(null)
  const panel = useRef<HTMLElement>(null)
  const show = useRef<HTMLButtonElement>(null)
  const hide = useRef<HTMLButtonElement>(null)
  const scene = useRef<SceneControls | null>(null)
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(true)
  const [full, setFull] = useState(false)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [active, setActive] = useState(-1)
  const [entering, setEntering] = useState(false)
  const [failed, setFailed] = useState(false)
  // Production navigation can reserialize the same layout props. Keep the
  // scene and its in-flight return animation alive for this layout's lifetime.
  const [entries] = useState(() =>
    [...items].sort((a, b) => theme(a.id).order - theme(b.id).order),
  )
  useLayoutEffect(() => {
    navigation.current = router
    currentPath.current = path
    scene.current?.navigate(path)
  }, [path, router])
  useEffect(() => {
    let cancelled = false
    setCanFullscreen(document.fullscreenEnabled)
    const change = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', change)
    if (matchMedia('(max-width: 760px)').matches) setOpen(false)
    import('./scene')
      .then(({ createScene }) => {
        if (cancelled) return
        scene.current = createScene(
          canvas.current!,
          panel.current!,
          entries,
          setActive,
          (href) => {
            setEntering(true)
            navigation.current.prefetch(href)
          },
          (href) => navigation.current.push(href),
          setEntering,
        )
        scene.current.navigate(currentPath.current)
      })
      .catch(() => {
        if (cancelled) return
        setFailed(true)
        setOpen(true)
      })
    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
      document.removeEventListener('fullscreenchange', change)
    }
  }, [entries])
  function reset() {
    scene.current?.reset()
  }
  return (
    <main
      className="hall"
      inert={path !== '/' || entering}
      aria-hidden={path !== '/'}
      data-entering={entering}
    >
      <div className="heavens" />
      <canvas
        ref={canvas}
        aria-label="Explore the hallway with WASD, look with arrow keys, enter a door with Enter, reset with Escape"
      />
      <div className="shade" />
      <header className="mast">
        <Brand />
        <nav>
          <a href="https://github.com/defrex" aria-label="GitHub">
            <Github size={17} />
            <span>GitHub</span>
          </a>
          <a
            href="https://www.linkedin.com/in/aronjones/"
            aria-label="LinkedIn"
          >
            <Linkedin size={17} />
            <span>LinkedIn</span>
          </a>
          {canFullscreen && (
            <button
              aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
              onClick={() =>
                full
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
              }
            >
              <span className="screenIcon" data-full={full}>
                <Minimize />
                <Maximize />
              </span>
            </button>
          )}
        </nav>
      </header>
      <aside
        ref={panel}
        className="directory"
        id="directory"
        inert={!open}
        onMouseLeave={() => scene.current?.leave()}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) scene.current?.leave()
        }}
      >
        <div className="dirTitle">
          <h1>Directory</h1>
          {!failed && (
            <button
              ref={hide}
              aria-controls="directory"
              aria-expanded={open}
              aria-label="Hide directory"
              onClick={() => {
                setOpen(false)
                requestAnimationFrame(() =>
                  show.current?.focus({ preventScroll: true }),
                )
                reset()
              }}
            >
              <PanelLeftClose />
            </button>
          )}
        </div>
        <div className="filters" data-filter={filter}>
          {['All', 'Articles', 'Projects'].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f)
                reset()
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <nav>
          {entries.map(({ id, title, href, description, year }, i) => {
            const { color, Icon } = theme(id)
            const external = !href.startsWith('/')
            const filtered =
              filter !== 'All' && external !== (filter === 'Projects')
            return (
              <div className="entry" key={id} inert={filtered}>
                <div>
                  <Link
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    title={String(year)}
                    aria-describedby={
                      description ? 'subtitle-' + id : undefined
                    }
                    aria-label={title + (external ? ' (opens in new tab)' : '')}
                    data-active={active === i}
                    onMouseEnter={() => scene.current?.preview(i)}
                    onFocus={() => scene.current?.preview(i)}
                    onClick={(e) => {
                      if (
                        !external &&
                        scene.current &&
                        !e.ctrlKey &&
                        !e.metaKey &&
                        !e.shiftKey &&
                        !e.altKey
                      ) {
                        e.preventDefault()
                        scene.current.enter(i)
                      }
                    }}
                  >
                    <Icon size={19} color={color} strokeWidth={1.65} />
                    <span>{title}</span>
                    {external && <ArrowUpRight size={15} />}
                    {description && (
                      <small id={'subtitle-' + id}>{description}</small>
                    )}
                  </Link>
                </div>
              </div>
            )
          })}
        </nav>
      </aside>

      <button
        className="showDir"
        ref={show}
        inert={open}
        aria-controls="directory"
        aria-expanded={open}
        onClick={() => {
          setOpen(true)
          requestAnimationFrame(() =>
            hide.current?.focus({ preventScroll: true }),
          )
          reset()
        }}
      >
        <PanelLeftOpen />
        Directory
      </button>
      <a
        className="skyCredit"
        href="https://science.nasa.gov/asset/roman/orion-nebula/"
        target="_blank"
        rel="noopener noreferrer"
        title="Orion Nebula · Nancy Grace Roman Space Telescope · NASA, STScI, Caltech/IPAC"
      >
        Orion Nebula · NASA Roman ↗
      </a>
      {!failed && (
        <footer>
          <div>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd> Move
          </div>
          <div>
            <kbd>←</kbd>
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            <kbd>→</kbd> Look
          </div>
          <div>
            <kbd>Enter</kbd> Open
          </div>
          <button onClick={reset}>
            <Compass size={17} /> Reset view
          </button>
        </footer>
      )}
    </main>
  )
}

export function Room({
  slug,
  children,
}: {
  slug: string
  children: React.ReactNode
}) {
  const { color, image, Icon } = theme(slug)
  const router = useRouter()
  const room = useRef<HTMLElement>(null)
  function back(event: React.MouseEvent<HTMLAnchorElement>) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !room.current ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    event.preventDefault()
    const content = room.current.querySelectorAll('header,article')
    const fades = Array.from(
      content,
      (element) =>
        element.animate(
          [{ opacity: 1 }, { opacity: 0, transform: 'translateY(10px)' }],
          { duration: 220, fill: 'forwards', easing: 'ease-in' },
        ).finished,
    )
    Promise.all(fades).then(
      () => router.push('/'),
      () => {},
    )
  }
  return (
    <main
      ref={room}
      className="room"
      style={
        {
          '--art': 'url(' + image + ')',
          '--light': color,
        } as React.CSSProperties
      }
    >
      <div className="chamber" aria-hidden />
      <header className="mast">
        <Brand />
        <Link href="/" onClick={back}>
          <ArrowLeft size={18} />
          Back to hallway
        </Link>
      </header>
      <article>
        <Icon color={color} size={36} />
        {children}
      </article>
    </main>
  )
}
