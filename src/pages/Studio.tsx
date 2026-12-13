import { Check, Copy, Dice5, Download, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { useSearchParams } from 'react-router'

import { Button, Chip, IconButton, ScriptTitle, SwatchGroup } from '../components/ui'
import { studio as copy } from '../content'
import { cx } from '../lib/cx'
import {
  paletteChoices,
  PIXEL_SIZE,
  renderToCanvas,
  sceneToPng,
  sceneToSvg,
  type Burst,
  type MotionId,
  type PaletteId,
  type PixelScene,
  type SceneKind,
} from '../lib/pixel'
import { useTitle } from '../lib/title'

const kinds = copy.pieces as { id: SceneKind; label: string }[]
const motions = copy.motions as { id: MotionId; label: string }[]
const kindIds = kinds.map((k) => k.id)
const motionIds = motions.map((m) => m.id)
const paletteIds = paletteChoices.map((p) => p.id)

function pick<T extends string>(value: string | null, allowed: readonly string[], fallback: T): T {
  return value && allowed.includes(value) ? (value as T) : fallback
}

/** A small canvas that draws one still frame of a scene. */
function Thumb({ scene, label, active, onClick }: { scene: PixelScene; label: string; active?: boolean; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (ref.current) renderToCanvas(ref.current, scene, 0)
  }, [scene.kind, scene.palette, scene.motion, scene.seed])
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      className={cx(
        'round overflow-hidden rounded-card border-2 transition-transform duration-200 hover:scale-[1.04]',
        active ? 'border-ink' : 'border-line',
      )}
    >
      <canvas ref={ref} width={PIXEL_SIZE} height={PIXEL_SIZE} className="block w-full [image-rendering:pixelated]" />
    </button>
  )
}

export function Studio() {
  useTitle('Studio')
  const [params, setParams] = useSearchParams()

  const scene: PixelScene = {
    kind: pick<SceneKind>(params.get('kind'), kindIds, 'sunset'),
    palette: pick<PaletteId>(params.get('palette'), paletteIds, 'dusk'),
    motion: pick<MotionId>(params.get('motion'), motionIds, 'twinkle'),
    seed: Math.max(1, Number(params.get('seed')) || 42),
  }

  const setScene = (next: Partial<PixelScene>) => {
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(next)) p.set(key, String(value))
        return p
      },
      { replace: true },
    )
  }

  const [playing, setPlaying] = useState(true)
  const [fps, setFps] = useState(8)
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const bursts = useRef<Burst[]>([])
  const sceneRef = useRef(scene)
  sceneRef.current = scene
  const playingRef = useRef(playing)
  playingRef.current = playing
  const fpsRef = useRef(fps)
  fpsRef.current = fps

  // Draw once whenever the scene changes.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    renderToCanvas(canvas, scene, performance.now(), bursts.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.kind, scene.palette, scene.motion, scene.seed])

  // Animation loop. It only repaints when a frame is due or a click is live.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false)
    let raf = 0
    let last = 0
    const loop = (now: number) => {
      const canvas = canvasRef.current
      const current = sceneRef.current
      if (canvas) {
        bursts.current = bursts.current.filter((b) => now - b.start < 700)
        const due = playingRef.current && current.motion !== 'still' && now - last >= 1000 / fpsRef.current
        if (due) last = now
        if (due || bursts.current.length) renderToCanvas(canvas, current, now, bursts.current)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const shuffle = () => setScene({ seed: Math.floor(Math.random() * 9999) + 1 })

  const onCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * PIXEL_SIZE)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * PIXEL_SIZE)
    bursts.current = [...bursts.current.slice(-3), { x, y, start: performance.now() }]
    renderToCanvas(canvas, scene, performance.now(), bursts.current)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transform = `perspective(900px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg)`
  }

  const resetTilt = () => {
    if (frameRef.current) frameRef.current.style.transform = ''
  }

  const downloadPng = () => {
    const a = document.createElement('a')
    a.href = sceneToPng(scene, 12)
    a.download = `moonlit-pixels-${scene.kind}-${scene.seed}.png`
    a.click()
  }

  const downloadSvg = () => {
    const blob = new Blob([sceneToSvg(scene, 12)], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `moonlit-pixels-${scene.kind}-${scene.seed}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* Clipboard blocked: the address bar still holds the link. */
    }
  }

  const kind = kinds.find((k) => k.id === scene.kind) ?? kinds[0]
  const motion = motions.find((m) => m.id === scene.motion) ?? motions[0]
  const light = paletteChoices.find((p) => p.id === scene.palette) ?? paletteChoices[0]
  const variations = [0, 1, 2, 3].map((i) => ({ ...scene, seed: scene.seed + i * 13 + 7 }))

  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-14 sm:px-6 sm:pt-20">
      <header className="mx-auto max-w-[620px] text-center">
        <ScriptTitle>{copy.title}</ScriptTitle>
        <p className="mt-4 text-[18px] text-body">{copy.lede}</p>
        <p className="mt-3 font-hand text-[19px] text-tan-text">
          {PIXEL_SIZE} × {PIXEL_SIZE} pixels, one small picture at a time
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-12">
        <div className="lg:sticky lg:top-24">
          <div
            ref={frameRef}
            onPointerMove={onPointerMove}
            onPointerLeave={resetTilt}
            className="doodle-bg rounded-panel p-4 shadow-card transition-transform duration-200 ease-out sm:p-6"
          >
            <div className="pixel-checker overflow-hidden rounded-card">
              <canvas
                ref={canvasRef}
                width={PIXEL_SIZE}
                height={PIXEL_SIZE}
                onClick={onCanvasClick}
                onKeyDown={(e) => {
                  if (e.key === 'r' || e.key === 'R') {
                    e.preventDefault()
                    shuffle()
                  }
                }}
                tabIndex={0}
                role="img"
                aria-label={`${kind.label} scene in ${light.name} light, with ${motion.label.toLowerCase()} motion`}
                className="block w-full cursor-crosshair [image-rendering:pixelated]"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <IconButton label={playing ? copy.pause : copy.play} onClick={() => setPlaying((v) => !v)}>
                {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
              </IconButton>
              <IconButton label={copy.shuffle} onClick={shuffle}>
                <Dice5 aria-hidden />
              </IconButton>
              <span className="text-[14px] text-muted tabular-nums">{scene.motion === 'still' ? 'Still frame' : `${fps} fps`}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setScene({ seed: 42, motion: 'twinkle', palette: 'dusk', kind: 'sunset' })}>
              <RotateCcw aria-hidden /> {copy.reset}
            </Button>
          </div>
          <p className="mt-2 text-[14px] text-muted">{copy.hint}</p>
        </div>

        <div className="space-y-7">
          <section aria-label={copy.piece}>
            <h2 className="text-[14px] font-semibold text-ink">{copy.piece}</h2>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {kinds.map((k) => (
                <Chip key={k.id} selected={scene.kind === k.id} onClick={() => setScene({ kind: k.id })}>
                  {k.label}
                </Chip>
              ))}
            </div>
          </section>

          <SwatchGroup label={copy.leather} options={paletteChoices} value={scene.palette} onChange={(id) => setScene({ palette: id as PaletteId })} />

          <section aria-label={copy.motion}>
            <h2 className="text-[14px] font-semibold text-ink">{copy.motion}</h2>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {motions.map((m) => (
                <Chip key={m.id} selected={scene.motion === m.id} onClick={() => setScene({ motion: m.id })}>
                  {m.label}
                </Chip>
              ))}
            </div>
            <label className={cx('mt-4 flex items-center gap-3', scene.motion === 'still' && 'opacity-45')}>
              <span className="w-12 text-[14px] text-muted">{copy.speed}</span>
              <input
                type="range"
                min={2}
                max={16}
                step={2}
                value={fps}
                disabled={scene.motion === 'still'}
                onChange={(e) => setFps(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-ink"
              />
              <span className="w-14 text-right text-[14px] tabular-nums text-ink">{fps} fps</span>
            </label>
          </section>

          <section aria-label={copy.variations}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[14px] font-semibold text-ink">{copy.variations}</h2>
              <button
                type="button"
                onClick={() => setParams(new URLSearchParams(), { replace: true })}
                className="round text-[13px] font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                {copy.clear}
              </button>
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {variations.map((v, i) => (
                <Thumb key={i} scene={v} label={`${copy.variations} ${i + 1}`} active={v.seed === scene.seed} onClick={() => setScene({ seed: v.seed })} />
              ))}
            </div>
          </section>

          <section aria-label={copy.exports} className="flex flex-wrap gap-2 border-t border-line pt-6">
            <Button variant="primary" onClick={downloadPng}>
              <Download aria-hidden /> {copy.downloadPng}
            </Button>
            <Button variant="secondary" onClick={downloadSvg}>
              <Download aria-hidden /> {copy.downloadSvg}
            </Button>
            <Button variant="secondary" onClick={copyLink}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />} {copied ? copy.copied : copy.copyLink}
            </Button>
          </section>

          <p className="text-[14px] text-muted" aria-live="polite">
            {kind.label} · {light.name} light · {motion.label.toLowerCase()} motion · variant {scene.seed}
          </p>
        </div>
      </div>
    </div>
  )
}
