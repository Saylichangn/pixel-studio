import { ArrowRight, Dice5, Hand, RotateCcw } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'

import { Lightbox, PaletteRow, SceneCard } from '../components/Gallery'
import { PixelOrb } from '../components/PixelOrb'
import { ScrollFeature } from '../components/ScrollFeature'
import { Button, ButtonLink, ScriptTitle, Signature } from '../components/ui'
import { brand, home, photos, scenes } from '../content'
import { useTitle } from '../lib/title'

const featured = scenes[1]

type HeroSparkle = { id: number; x: number; y: number }

function Hero({ onOpen }: { onOpen: () => void }) {
  const frame = useRef<HTMLButtonElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const stars = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLSpanElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const [drift, setDrift] = useState(0)
  const [sparkles, setSparkles] = useState<HeroSparkle[]>([])
  const [moved, setMoved] = useState(false)
  const seq = useRef(0)
  const lastSpark = useRef(0)
  const ignoreClick = useRef(0)
  const placed = useRef({ x: 0, y: 0 })
  const drag = useRef({ id: -1, startX: 0, startY: 0, originX: 0, originY: 0, x: 0, y: 0, moved: false, fromButton: false })

  useEffect(() => {
    const onScroll = () => {
      setDrift(Math.min(26, window.scrollY * 0.05))
      if (cursor.current) cursor.current.style.opacity = '0'
      handle.current?.classList.remove('hero-magnifier-on')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const between = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

  const cardTransform = (x: number, y: number, lift = 0) => {
    const turn = between(x * 0.015, -3.5, 3.5)
    return `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${(1 + lift).toFixed(3)})`
  }

  const showCursor = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    handle.current?.classList.add('hero-magnifier-on')
    if (!cursor.current) return
    cursor.current.style.transform = `translate3d(${e.clientX - 17}px, ${e.clientY - 17}px, 0)`
    cursor.current.style.opacity = '1'
  }

  const hideCursor = () => {
    if (cursor.current) cursor.current.style.opacity = '0'
    handle.current?.classList.remove('hero-magnifier-on')
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const panel = handle.current
    if (!panel) return
    const rect = panel.getBoundingClientRect()

    if (e.pointerType === 'mouse') showCursor(e)
    else hideCursor()

    if (glow.current) {
      glow.current.style.left = `${e.clientX - rect.left}px`
      glow.current.style.top = `${e.clientY - rect.top}px`
      glow.current.style.opacity = '1'
    }
    if (stars.current) {
      const sx = (e.clientX - rect.left) / rect.width - 0.5
      const sy = (e.clientY - rect.top) / rect.height - 0.5
      stars.current.style.transform = `translate3d(${(sx * 16).toFixed(1)}px, ${(sy * 12).toFixed(1)}px, 0)`
    }

    if (drag.current.id !== -1) {
      const dx = e.clientX - drag.current.startX
      const dy = e.clientY - drag.current.startY
      if (!drag.current.moved && Math.hypot(dx, dy) > 5) {
        drag.current.moved = true
        panel.dataset.dragging = 'true'
        panel.style.boxShadow = '0 34px 70px -28px rgb(20 20 20 / 0.45)'
      }
      if (!drag.current.moved) return

      const limit = {
        x: Math.min(180, Math.max(48, window.innerWidth * 0.18)),
        y: Math.min(140, Math.max(44, window.innerHeight * 0.18)),
      }
      const x = between(drag.current.originX + dx, -limit.x, limit.x)
      const y = between(drag.current.originY + dy, -limit.y, limit.y)
      drag.current.x = x
      drag.current.y = y
      if (card.current) card.current.style.transform = cardTransform(x, y, 0.015)
    } else {
      const el = frame.current
      if (el && e.pointerType === 'mouse') {
        const btn = el.getBoundingClientRect()
        const px = (e.clientX - btn.left) / btn.width - 0.5
        const py = (e.clientY - btn.top) / btn.height - 0.5
        el.style.transform = `perspective(1000px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) scale(1.01)`
      }
    }

    if (e.pointerType === 'mouse' || drag.current.moved) {
      const now = performance.now()
      if (now - lastSpark.current > 65) {
        lastSpark.current = now
        const id = ++seq.current
        setSparkles((all) => [...all.slice(-11), { id, x: e.clientX - rect.left, y: e.clientY - rect.top }])
      }
    }
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (e.pointerType === 'mouse') showCursor(e)
    else hideCursor()
    const el = card.current
    if (!el) return
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: placed.current.x,
      originY: placed.current.y,
      x: placed.current.x,
      y: placed.current.y,
      moved: false,
      fromButton: frame.current?.contains(e.target as Node) ?? false,
    }
    el.style.transition = 'none'
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* synthetic pointers and some browsers have no capture */
    }
  }

  const settle = (cancelled = false) => {
    if (drag.current.id === -1) return
    const el = card.current
    const wasMoved = drag.current.moved
    const fromButton = drag.current.fromButton
    const x = drag.current.x
    const y = drag.current.y
    drag.current.id = -1
    drag.current.moved = false

    if (frame.current) frame.current.style.transform = ''
    if (el) {
      el.style.transition = wasMoved ? 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease' : ''
      if (wasMoved) {
        placed.current = { x, y }
        el.style.transform = cardTransform(x, y)
        setMoved(Math.abs(x) > 3 || Math.abs(y) > 3)
        ignoreClick.current = performance.now() + 400
      }
    }
    if (handle.current) {
      delete handle.current.dataset.dragging
      handle.current.style.boxShadow = ''
    }

    hideCursor()

    if (!wasMoved && !cancelled && fromButton) {
      onOpen()
      ignoreClick.current = performance.now() + 140
    }
  }

  const reset = () => {
    placed.current = { x: 0, y: 0 }
    drag.current.x = 0
    drag.current.y = 0
    setMoved(false)
    if (card.current) {
      card.current.style.transition = 'transform 550ms cubic-bezier(0.34, 1.56, 0.64, 1)'
      card.current.style.transform = cardTransform(0, 0)
    }
    if (handle.current) handle.current.style.boxShadow = ''
  }

  const onLeave = (e: PointerEvent<HTMLDivElement>) => {
    hideCursor()
    if (e.pointerType !== 'mouse' || drag.current.id !== -1) return
    if (frame.current) frame.current.style.transform = ''
    if (stars.current) stars.current.style.transform = ''
    if (glow.current) glow.current.style.opacity = '0'
  }

  const open = () => {
    hideCursor()
    if (performance.now() < ignoreClick.current) return
    onOpen()
  }

  return (
    <section aria-labelledby="hero-title" className="relative mx-auto max-w-[980px] px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="text-center">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <ScriptTitle size="xl">
            <span id="hero-title" className="block">
              {home.title[0]}
              <span className="block pl-[1.1em]">{home.title[1]}</span>
            </span>
          </ScriptTitle>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.7 }}>
          <Signature name={brand.maker} className="mt-5" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mx-auto mt-5 max-w-[520px] text-[18px] leading-[1.6] text-body sm:text-[20px]"
        >
          {home.intro}
        </motion.p>
      </div>

      <div className="relative z-30 mt-7 flex animate-rise items-start justify-center gap-20 sm:pointer-events-none sm:absolute sm:inset-x-0 sm:top-[126px] sm:mt-0 sm:justify-between lg:top-[150px]">
        <PixelOrb
          src={photos.pixelMoon}
          label={home.orbs.moon}
          className="pointer-events-auto size-[92px] sm:size-[104px] lg:size-[164px]"
        />
        <PixelOrb
          src={photos.pixelStar}
          label={home.orbs.star}
          className="pixel-orb-group--right pointer-events-auto size-[92px] sm:size-[104px] lg:size-[164px]"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-9"
        style={{ transform: `translateY(${drift * -0.6}px)` }}
      >
        <div ref={card} className="relative z-20 will-change-transform">
          <div
            ref={handle}
            onPointerDown={onDown}
            onPointerEnter={showCursor}
            onPointerMove={onMove}
            onPointerUp={() => settle()}
            onPointerCancel={() => settle(true)}
            onPointerLeave={onLeave}
            onLostPointerCapture={() => settle()}
            onDragStart={(e) => e.preventDefault()}
            className="doodle-bg hero-magnifier-target relative touch-pan-y select-none rounded-panel p-3 shadow-card sm:p-5"
          >
            <div ref={stars} aria-hidden className="pointer-events-none absolute inset-0 z-10 transition-transform duration-300 ease-out">
              <span className="absolute left-[6%] top-[12%] size-1.5 rotate-45 animate-float bg-white/70" />
              <span className="absolute right-[9%] top-[22%] size-1 rotate-45 animate-float bg-white/50" style={{ animationDelay: '-2s' }} />
              <span className="absolute bottom-[16%] left-[18%] size-1 rotate-45 animate-float bg-white/40" style={{ animationDelay: '-4s' }} />
              <span className="absolute bottom-[26%] right-[22%] size-1.5 rotate-45 animate-float bg-white/50" style={{ animationDelay: '-3s' }} />
            </div>
            <span ref={glow} aria-hidden className="card-glow opacity-0 transition-opacity duration-200" />
            <button
              ref={frame}
              type="button"
              onClick={open}
              aria-label={`${featured.title}, ${featured.place}. ${home.dragHint} ${home.open}`}
              className="relative block w-full overflow-hidden rounded-card bg-ink text-left transition-transform duration-200 ease-out"
            >
              <img
                src={photos[featured.photo]}
                alt={`${featured.title}, a pixel scene of ${featured.place.toLowerCase()}`}
                width={602}
                height={312}
                draggable={false}
                className="kenburns block w-full select-none [image-rendering:pixelated]"
              />
            </button>
            {sparkles.map((s) => (
              <span key={s.id} aria-hidden className="sparkle" style={{ left: s.x, top: s.y }} />
            ))}
            <span className="pointer-events-none absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-[12px] font-medium text-white/90 shadow-bubble backdrop-blur-sm">
              <Hand aria-hidden className="size-3.5" /> {home.drag}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[14px] text-muted">
            <span>
              <strong className="font-semibold text-ink">{featured.title}</strong> · {featured.place}
            </span>
            <span>{home.hint}</span>
          </div>
          <div className="mt-2 flex min-h-9 flex-wrap items-center justify-between gap-2">
            <PaletteRow src={photos[featured.photo]} />
            {moved && (
              <button
                type="button"
                onClick={reset}
                className="animate-pop inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3 text-[13px] font-medium text-ink transition-colors hover:bg-cream"
              >
                <RotateCcw aria-hidden className="size-3.5" /> {home.reset}
              </button>
            )}
          </div>
        </div>
      </motion.div>
      {createPortal(
        <div ref={cursor} aria-hidden className="hero-magnifier">
          <span className="hero-magnifier__glow" />
          <img
            src="/images/cursor-magnifier.webp"
            alt=""
            width={40}
            height={42}
            draggable={false}
            className="hero-magnifier__image"
          />
        </div>,
        document.body,
      )}
    </section>
  )
}

function Marquee() {
  return (
    <div className="marquee mt-14 overflow-hidden border-y border-line py-3" aria-hidden>
      <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
        {[...scenes, ...scenes].map((scene, i) => (
          <span key={`${scene.slug}-${i}`} className="flex items-center gap-3">
            <span className="font-script text-[26px] font-bold leading-none text-ink">{scene.title}</span>
            <span className="text-[13px] uppercase tracking-[0.14em] text-muted">{scene.mood}</span>
            <span className="text-[18px] text-tan">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function Gallery({ onOpen, onRandom }: { onOpen: (i: number) => void; onRandom: () => void }) {
  return (
    <section aria-labelledby="scenes" className="mx-auto mt-20 max-w-[1120px] px-4 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <ScriptTitle as="h2" size="md">
            <span id="scenes">{home.galleryTitle}</span>
          </ScriptTitle>
          <p className="mt-2 max-w-md text-body">{home.galleryBody}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onRandom}>
            <Dice5 aria-hidden /> {home.random}
          </Button>
          <ButtonLink to="/studio" variant="primary">
            {home.ctaButton} <ArrowRight aria-hidden />
          </ButtonLink>
        </div>
      </div>
      <div className="mt-8 columns-1 gap-6 sm:columns-2">
        {scenes.map((scene, i) => (
          <div key={scene.slug} className="mb-10 animate-rise break-inside-avoid" style={{ animationDelay: `${Math.min(i, 6) * 70}ms` }}>
            <SceneCard scene={scene} onOpen={() => onOpen(i)} />
          </div>
        ))}
      </div>
    </section>
  )
}

function ProcessCard({ step, index }: { step: { title: string; body: string }; index: number }) {
  const card = useRef<HTMLDivElement>(null)

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = card.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    el.style.setProperty('--spot-x', `${x}px`)
    el.style.setProperty('--spot-y', `${y}px`)
    const px = x / rect.width - 0.5
    const py = y / rect.height - 0.5
    el.style.transform = `perspective(700px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-3px)`
  }

  const reset = () => {
    if (card.current) card.current.style.transform = ''
  }

  return (
    <li className="animate-rise" style={{ animationDelay: `${index * 80}ms` }}>
      <div
        ref={card}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="group relative h-full overflow-hidden rounded-panel border border-line bg-paper p-5 transition-transform duration-300 hover:shadow-card"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: 'radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgb(201 138 75 / 0.18), transparent 70%)' }}
        />
        <div className="relative">
          <span aria-hidden className="font-hand text-[22px] text-tan-text">
            0{index + 1}
          </span>
          <h3 className="mt-1 text-[17px] font-semibold text-ink">{step.title}</h3>
          <p className="mt-1 text-[15px] text-body">{step.body}</p>
        </div>
      </div>
    </li>
  )
}

function Process() {
  return (
    <section aria-labelledby="process" className="mx-auto mt-24 max-w-[1120px] px-4 sm:px-6">
      <ScriptTitle as="h2" size="md">
        <span id="process">{home.processTitle}</span>
      </ScriptTitle>
      <p className="mt-2 text-body">{home.processBody}</p>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {home.process.map((step, i) => (
          <ProcessCard key={step.title} step={step} index={i} />
        ))}
      </ol>
    </section>
  )
}

function Cta() {
  const panel = useRef<HTMLDivElement>(null)

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = panel.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section aria-labelledby="home-cta" className="mx-auto mt-24 max-w-[720px] px-4">
      <div ref={panel} onPointerMove={onMove} className="doodle-bg group relative overflow-hidden rounded-panel px-6 py-12 text-center">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: 'radial-gradient(300px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgb(255 255 255 / 0.55), transparent 65%)' }}
        />
        <div className="relative">
          <ScriptTitle as="h2" size="md">
            <span id="home-cta">{home.ctaTitle}</span>
          </ScriptTitle>
          <p className="mx-auto mt-3 max-w-md text-[17px] text-body">{home.ctaBody}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/studio" variant="blue">
              {home.ctaButton} <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink to="/story" variant="secondary">
              About the studio
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Home() {
  useTitle()
  const [open, setOpen] = useState<number | null>(null)

  return (
    <>
      <Hero onOpen={() => setOpen(1)} />
      <Marquee />
      <Gallery onOpen={setOpen} onRandom={() => setOpen(Math.floor(Math.random() * scenes.length))} />
      <ScrollFeature />
      <Process />
      <Cta />
      {open !== null && (
        <Lightbox
          index={open}
          onClose={() => setOpen(null)}
          onStep={(dir) => setOpen((i) => (i === null ? 0 : (i + dir + scenes.length) % scenes.length))}
        />
      )}
    </>
  )
}
