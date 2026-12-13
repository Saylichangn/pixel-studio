import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

import { home, photos, scenes, type Scene } from '../content'
import { cx } from '../lib/cx'

/* --------------------------------------------------------------- palette */

function toRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
}

function apart(a: string, b: string) {
  const [r1, g1, b1] = toRgb(a)
  const [r2, g2, b2] = toRgb(b)
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2)
}

/** Reads the picture once and returns four colours that sit apart from each other. */
export function extractPalette(src: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const size = 64
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve([])
        return
      }
      ctx.drawImage(img, 0, 0, size, size)
      const data = ctx.getImageData(0, 0, size, size).data
      const counts = new Map<number, number>()
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue
        const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4)
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
      const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1])
      const out: string[] = []
      for (const [key] of ranked) {
        const r = ((key >> 8) & 15) * 17
        const g = ((key >> 4) & 15) * 17
        const b = (key & 15) * 17
        if (r + g + b < 36) continue
        const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
        if (out.every((h) => apart(h, hex) > 46)) out.push(hex)
        if (out.length === 4) break
      }
      resolve(out)
    }
    img.onerror = () => resolve([])
    img.src = src
  })
}

export function PaletteRow({ src, className }: { src: string; className?: string }) {
  const [colours, setColours] = useState<string[]>([])
  const [copied, setCopied] = useState('')

  useEffect(() => {
    let live = true
    extractPalette(src).then((list) => {
      if (live) setColours(list)
    })
    return () => {
      live = false
    }
  }, [src])

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex)
      setCopied(hex)
      window.setTimeout(() => setCopied(''), 1400)
    } catch {
      setCopied('')
    }
  }

  return (
    <div className={cx('flex items-center gap-1.5', className)}>
      {colours.map((hex) => (
        <button
          key={hex}
          type="button"
          onClick={() => copy(hex)}
          title={`Copy ${hex}`}
          aria-label={`Copy colour ${hex}`}
          className="round size-6 rounded-full border border-black/15 shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)] transition-transform duration-150 hover:scale-115 focus-visible:scale-115"
          style={{ backgroundColor: hex }}
        />
      ))}
      <span aria-live="polite" className="ml-1 text-[12px] font-medium text-tan-text">
        {copied ? `${home.copied} ${copied}` : ''}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ card */

type Sparkle = { id: number; x: number; y: number }

export function SceneCard({ scene, onOpen }: { scene: Scene; onOpen: () => void }) {
  const frame = useRef<HTMLButtonElement>(null)
  const [sparkles, setSparkles] = useState<Sparkle[]>([])
  const [glow, setGlow] = useState({ x: 0, y: 0, on: false })
  const seq = useRef(0)
  const last = useRef(0)

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = frame.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) scale(1.015)`
    setGlow({ x: e.clientX - rect.left, y: e.clientY - rect.top, on: true })

    const now = performance.now()
    if (now - last.current < 70) return
    last.current = now
    const id = ++seq.current
    setSparkles((all) => [...all.slice(-9), { id, x: e.clientX - rect.left, y: e.clientY - rect.top }])
  }

  const reset = () => {
    if (frame.current) frame.current.style.transform = ''
    setGlow((g) => ({ ...g, on: false }))
  }

  return (
    <article className="group">
      <button
        ref={frame}
        type="button"
        onClick={onOpen}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="relative block w-full overflow-hidden rounded-panel bg-ink shadow-card transition-transform duration-200 ease-out"
        aria-label={`${scene.title}, ${scene.place}. ${home.open}`}
      >
        <img
          src={photos[scene.photo]}
          alt={`${scene.title}, a pixel scene of ${scene.place.toLowerCase()}`}
          width={602}
          height={312}
          draggable={false}
          className="block w-full select-none transition-transform duration-700 ease-out [image-rendering:pixelated] group-hover:scale-[1.03]"
        />
        {glow.on && <span aria-hidden className="card-glow" style={{ left: glow.x, top: glow.y }} />}
        <span className="absolute left-3 top-3 z-[3] rounded-chip bg-ink/80 px-3 py-1 text-[12px] font-semibold text-white">{scene.mood}</span>
        <span className="absolute right-3 top-3 z-[3] rounded-chip bg-page/90 px-3 py-1 text-[12px] font-semibold text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          {home.open}
        </span>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] translate-y-full bg-gradient-to-t from-ink/90 via-ink/50 to-transparent px-4 pb-3 pt-12 text-[13px] leading-snug text-white/90 transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-within:translate-y-0">
          {scene.body}
        </span>
        {sparkles.map((s) => (
          <span key={s.id} aria-hidden className="sparkle" style={{ left: s.x, top: s.y }} />
        ))}
      </button>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-script text-[32px] font-bold leading-none text-ink">{scene.title}</h3>
          <p className="mt-1 text-[14px] text-muted">{scene.place}</p>
        </div>
        <PaletteRow src={photos[scene.photo]} className="shrink-0 pt-1" />
      </div>
    </article>
  )
}

/* -------------------------------------------------------------- lightbox */

export function Lightbox({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (dir: 1 | -1) => void }) {
  const scene = scenes[index]
  const closeRef = useRef<HTMLButtonElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)

  const swipeStart = (e: PointerEvent<HTMLDivElement>) => {
    swipe.current = { x: e.clientX, y: e.clientY }
  }

  const swipeEnd = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current
    swipe.current = null
    if (!start) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.4) return
    onStep(dx < 0 ? 1 : -1)
  }

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose, onStep])

  if (!scene) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={scene.title}
      className="fixed inset-0 z-[80] grid place-items-center bg-ink/85 p-4"
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="round fixed right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-page text-ink shadow-card hover:bg-cream"
      >
        <X aria-hidden className="size-5" />
      </button>
      <div
        className="modal-in relative w-full max-w-[980px] touch-pan-y"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={swipeStart}
        onPointerUp={swipeEnd}
        onPointerCancel={() => { swipe.current = null }}
      >
        <div className="overflow-hidden rounded-panel bg-ink shadow-card">
          <img
            src={photos[scene.photo]}
            alt={`${scene.title}, a pixel scene of ${scene.place.toLowerCase()}`}
            width={602}
            height={312}
            className="block w-full [image-rendering:pixelated]"
          />
        </div>
        <div className="mt-3 flex flex-col gap-3 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-script text-[30px] font-bold leading-none">
              {scene.title} <span className="font-sans text-[15px] font-medium text-white/70">· {scene.place}</span>
            </p>
            <p className="mt-1 max-w-lg text-[14px] text-white/75">{scene.body}</p>
          </div>
          <PaletteRow src={photos[scene.photo]} className="shrink-0" />
        </div>

        <div className="absolute inset-y-0 -left-3 hidden items-center sm:flex">
          <button
            type="button"
            onClick={() => onStep(-1)}
            aria-label="Previous scene"
            className="round grid size-11 place-items-center rounded-full bg-page/90 text-ink shadow-card hover:bg-page"
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
        </div>
        <div className="absolute inset-y-0 -right-3 hidden items-center sm:flex">
          <button
            type="button"
            onClick={() => onStep(1)}
            aria-label="Next scene"
            className="round grid size-11 place-items-center rounded-full bg-page/90 text-ink shadow-card hover:bg-page"
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
