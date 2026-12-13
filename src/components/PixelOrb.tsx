import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { home } from '../content'
import { cx } from '../lib/cx'

/** A flat pixel picture given thickness: 16 copies of it are stacked along Z,
 *  seen through a perspective camera, so it reads as a solid object. */
const LAYERS = 16
const STEP = 2.4
const SPIN_SPEED = 64 // degrees per second while the pointer is on it
const SETTLE_SPEED = 460 // degrees per second as it finishes its turn
const LIMIT = { x: 84, y: 60 }
const KEY_STEP = 14

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const place = (node: HTMLDivElement | null, x: number, y: number) => {
  if (node) node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
}

/** A draggable 3D pixel ornament. Hover or focus to spin it, drag to move it. */
export function PixelOrb({ src, label, className }: { src: string; label: string; className?: string }) {
  const shell = useRef<HTMLDivElement>(null)
  const spin = useRef<HTMLDivElement>(null)
  const angle = useRef(0)
  const frame = useRef(0)
  const clock = useRef(0)
  const mode = useRef<'idle' | 'spin' | 'settle'>('idle')
  const placed = useRef({ x: 0, y: 0 })
  const drag = useRef({ id: -1, startX: 0, startY: 0, originX: 0, originY: 0, x: 0, y: 0, moved: false })
  const [moved, setMoved] = useState(false)

  useEffect(() => {
    return () => {
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [])

  const paint = (deg: number) => {
    if (spin.current) spin.current.style.transform = `rotateY(${deg.toFixed(2)}deg)`
  }

  const step = (now: number) => {
    frame.current = 0
    const dt = clock.current ? Math.min(48, now - clock.current) : 16
    clock.current = now

    if (mode.current === 'spin') {
      angle.current = (angle.current + (dt / 1000) * SPIN_SPEED) % 360
      paint(angle.current)
      frame.current = requestAnimationFrame(step)
      return
    }

    if (mode.current === 'settle' && angle.current > 0.4) {
      const target = Math.ceil((angle.current + 0.4) / 360) * 360
      const next = Math.min(target, angle.current + (dt / 1000) * SETTLE_SPEED)
      if (target - next < 0.8) {
        angle.current = 0
        paint(0)
        mode.current = 'idle'
        clock.current = 0
        return
      }
      angle.current = next
      paint(next)
      frame.current = requestAnimationFrame(step)
      return
    }

    angle.current = 0
    paint(0)
    mode.current = 'idle'
    clock.current = 0
  }

  const spinUp = () => {
    if (still()) return
    mode.current = 'spin'
    if (!frame.current) frame.current = requestAnimationFrame(step)
  }

  const spinDown = () => {
    if (still() || mode.current !== 'spin') return
    if (angle.current < 0.4) {
      paint(0)
      return
    }
    mode.current = 'settle'
    if (!frame.current) frame.current = requestAnimationFrame(step)
  }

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
    spinUp()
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
    d.x = clamp(d.originX + dx, -LIMIT.x, LIMIT.x)
    d.y = clamp(d.originY + dy, -LIMIT.y, LIMIT.y)
    place(shell.current, d.x, d.y)
  }

  const settle = () => {
    const d = drag.current
    if (d.id === -1) return
    d.id = -1
    if (!d.moved) return
    placed.current = { x: d.x, y: d.y }
    setMoved(Math.abs(d.x) > 2 || Math.abs(d.y) > 2)
    const node = shell.current
    if (node) {
      node.style.transition = 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)'
      place(node, d.x, d.y)
    }
  }

  const putBack = () => {
    placed.current = { x: 0, y: 0 }
    drag.current.x = 0
    drag.current.y = 0
    setMoved(false)
    const node = shell.current
    if (node) {
      node.style.transition = 'transform 620ms cubic-bezier(0.34, 1.56, 0.64, 1)'
      place(node, 0, 0)
    }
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
    const x = clamp(placed.current.x + dir[0] * KEY_STEP, -LIMIT.x, LIMIT.x)
    const y = clamp(placed.current.y + dir[1] * KEY_STEP, -LIMIT.y, LIMIT.y)
    placed.current = { x, y }
    setMoved(Math.abs(x) > 2 || Math.abs(y) > 2)
    if (shell.current) {
      shell.current.style.transition = 'transform 240ms ease-out'
      place(shell.current, x, y)
    }
  }

  return (
    <div className={cx('pixel-orb-group', className)}>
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
        onPointerEnter={spinUp}
        onPointerLeave={spinDown}
        onFocus={spinUp}
        onBlur={spinDown}
        onKeyDown={onKey}
        onDragStart={(e) => e.preventDefault()}
        className="pixel-orb"
      >
        <span aria-hidden className="pixel-orb__glow" />
        <span aria-hidden className="pixel-orb__shadow" />
        <div aria-hidden className="pixel-orb__body">
          <div ref={spin} className="pixel-orb__spin">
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
      {moved ? (
        <button
          type="button"
          onClick={putBack}
          className="pixel-orb__reset inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3 text-[12px] font-medium text-ink transition-colors hover:bg-cream"
        >
          <RotateCcw aria-hidden className="size-3.5" /> {home.orbs.back}
        </button>
      ) : (
        <span aria-hidden className="pixel-orb__hint">
          {home.drag}
        </span>
      )}
    </div>
  )
}
