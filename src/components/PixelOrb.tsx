import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { home } from '../content'
import { cx } from '../lib/cx'

/** A flat pixel picture given thickness: 16 copies of it are stacked along Z,
 *  seen through a perspective camera, so it reads as a solid object. */
const LAYERS = 16
const STEP = 2.4
/** The most it may turn each way, in degrees. */
const MAX_TURN = 32
const KEY_STEP = 14

type Room = { minX: number; maxX: number; minY: number; maxY: number }

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
/** Room the "put it back" button needs under the moon, in pixels. */
const RESET_ROOM = 40

const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const place = (node: HTMLElement | null, x: number, y: number) => {
  if (node) node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
}

/** A draggable 3D pixel ornament. The pointer turns it 32 degrees each way,
 *  left, right, up and down. You can drag it to any spot in the window. */
export function PixelOrb({ src, label, className }: { src: string; label: string; className?: string }) {
  const group = useRef<HTMLDivElement>(null)
  const shell = useRef<HTMLDivElement>(null)
  const turner = useRef<HTMLDivElement>(null)
  const reset = useRef<HTMLDivElement>(null)
  const placed = useRef({ x: 0, y: 0 })
  const drag = useRef({ id: -1, startX: 0, startY: 0, originX: 0, originY: 0, x: 0, y: 0, moved: false })
  const [moved, setMoved] = useState(false)

  /** How far the moon may go from its home spot: edge to edge of the window.
   *  The group has no transform, so its box is the home spot. */
  const room = (): Room => {
    const node = group.current
    if (!node) return { minX: 0, maxX: 0, minY: 0, maxY: 0 }
    const rect = node.getBoundingClientRect()
    return {
      minX: -rect.left,
      maxX: Math.max(-rect.left, window.innerWidth - rect.right),
      minY: -rect.top,
      maxY: Math.max(-rect.top, window.innerHeight - rect.bottom),
    }
  }

  /** Move the moon and its "put it back" button together. */
  const moveTo = (x: number, y: number, easing: string | null) => {
    if (easing) {
      if (shell.current) shell.current.style.transition = easing
      if (reset.current) reset.current.style.transition = easing
    }
    place(shell.current, x, y)
    place(reset.current, x, y)
    /* Near the bottom of the window the button goes above the moon, so it
       stays in view. */
    const node = group.current
    const box = reset.current
    if (node && box) {
      const rect = node.getBoundingClientRect()
      const low = rect.bottom + y + RESET_ROOM > window.innerHeight
      box.classList.toggle('pixel-orb__reset--above', low)
    }
  }

  useEffect(() => {
    if (still()) return

    const turn = (clientX: number, clientY: number) => {
      const across = clamp((clientX / window.innerWidth) * 2 - 1, -1, 1)
      const down = clamp((clientY / window.innerHeight) * 2 - 1, -1, 1)
      if (turner.current) turner.current.style.transform = `rotateX(${(-down * MAX_TURN).toFixed(2)}deg) rotateY(${(across * MAX_TURN).toFixed(2)}deg)`
    }
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'mouse') turn(e.clientX, e.clientY)
    }
    const faceFront = () => {
      if (turner.current) turner.current.style.transform = 'rotateX(0deg) rotateY(0deg)'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', faceFront)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', faceFront)
    }
  }, [])

  /* A smaller window must not leave the moon outside it. */
  useEffect(() => {
    const onResize = () => {
      const r = room()
      const x = clamp(placed.current.x, r.minX, r.maxX)
      const y = clamp(placed.current.y, r.minY, r.maxY)
      if (x === placed.current.x && y === placed.current.y) return
      placed.current = { x, y }
      drag.current.x = x
      drag.current.y = y
      moveTo(x, y, 'transform 240ms ease-out')
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const node = shell.current
    if (!node) return
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: placed.current.x,
      originY: placed.current.y,
      x: placed.current.x,
      y: placed.current.y,
      moved: false,
    }
    node.style.transition = 'none'
    if (reset.current) reset.current.style.transition = 'none'
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* synthetic pointers and some browsers have no capture */
    }
  }

  const onDragMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.moved && Math.hypot(dx, dy) > 4) d.moved = true
    if (!d.moved) return
    const r = room()
    d.x = clamp(d.originX + dx, r.minX, r.maxX)
    d.y = clamp(d.originY + dy, r.minY, r.maxY)
    moveTo(d.x, d.y, null)
  }

  const settle = () => {
    const d = drag.current
    if (d.id === -1) return
    d.id = -1
    if (!d.moved) return
    placed.current = { x: d.x, y: d.y }
    setMoved(Math.abs(d.x) > 2 || Math.abs(d.y) > 2)
    moveTo(d.x, d.y, 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)')
  }

  const putBack = () => {
    placed.current = { x: 0, y: 0 }
    drag.current.x = 0
    drag.current.y = 0
    setMoved(false)
    moveTo(0, 0, 'transform 620ms cubic-bezier(0.34, 1.56, 0.64, 1)')
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dirs: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    const dir = dirs[e.key]
    if (!dir) return
    e.preventDefault()
    const r = room()
    const x = clamp(placed.current.x + dir[0] * KEY_STEP, r.minX, r.maxX)
    const y = clamp(placed.current.y + dir[1] * KEY_STEP, r.minY, r.maxY)
    placed.current = { x, y }
    setMoved(Math.abs(x) > 2 || Math.abs(y) > 2)
    moveTo(x, y, 'transform 240ms ease-out')
  }

  return (
    <div ref={group} className={cx('pixel-orb-group', className)}>
      <div
        ref={shell}
        role="button"
        tabIndex={0}
        aria-label={`${label}. ${home.orbs.hint}`}
        onPointerDown={onDown}
        onPointerMove={onDragMove}
        onPointerUp={settle}
        onPointerCancel={settle}
        onLostPointerCapture={settle}
        onKeyDown={onKey}
        onDragStart={(e) => e.preventDefault()}
        className="pixel-orb"
      >
        <span aria-hidden className="pixel-orb__glow" />
        <span aria-hidden className="pixel-orb__shadow" />
        <div aria-hidden className="pixel-orb__body">
          <div ref={turner} className="pixel-orb__spin">
            {Array.from({ length: LAYERS }, (_, i) => (
              <span
                key={i}
                className="pixel-orb__layer"
                style={{ transform: `translateZ(${((i - (LAYERS - 1) / 2) * STEP).toFixed(2)}px)` }}
              >
                <img
                  src={src}
                  alt=""
                  draggable={false}
                  decoding="async"
                  style={{ filter: `brightness(${(0.6 + (0.4 * i) / (LAYERS - 1)).toFixed(3)})` }}
                />
              </span>
            ))}
          </div>
        </div>
        <span aria-hidden className="pixel-orb__spark pixel-orb__spark--a" />
        <span aria-hidden className="pixel-orb__spark pixel-orb__spark--b" />
      </div>
      <div ref={reset} className="pixel-orb__reset">
        {moved && (
          <button
            type="button"
            onClick={putBack}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3 text-[12px] font-medium text-ink transition-colors hover:bg-cream"
          >
            <RotateCcw aria-hidden className="size-3.5" /> {home.orbs.back}
          </button>
        )}
      </div>
    </div>
  )
}
