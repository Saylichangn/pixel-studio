import { useEffect, useRef, useState, type PointerEvent } from 'react'

import { feature as copy, photos } from '../content'

/** Scroll progress of an element through the viewport: 0 when its top edge
 *  reaches the bottom of the screen, 1 when its bottom edge leaves the top. */
function useScrollProgress(ref: React.RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0)

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const update = () => {
      const el = ref.current
      if (!el) return
      if (still) {
        setP(0.85)
        return
      }
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const span = rect.height + vh * 0.9
      const seen = vh * 0.9 - rect.top
      setP(Math.min(1, Math.max(0, seen / span)))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [ref])

  return p
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ramp = (p: number, from: number, to: number) => clamp((p - from) / (to - from))

export function ScrollFeature() {
  const wrap = useRef<HTMLDivElement>(null)
  const tilt = useRef<HTMLDivElement>(null)
  const p = useScrollProgress(wrap)

  const open = ramp(p, 0.06, 0.78)
  const words = ramp(p, 0.5, 0.82)

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = tilt.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transform = `perspective(1200px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`
  }

  const resetTilt = () => {
    if (tilt.current) tilt.current.style.transform = ''
  }

  return (
    <section aria-labelledby="feature" className="mx-auto mt-24 max-w-[1120px] px-4 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] uppercase tracking-[0.16em] text-tan-text">{copy.kicker}</p>
          <h2 id="feature" className="mt-1 font-script text-[38px] font-bold leading-none text-ink sm:text-[46px]">
            {copy.title}
          </h2>
        </div>
        <p className="max-w-[26rem] text-[15px] text-muted">{copy.body}</p>
      </div>

      <div ref={wrap} className="mt-6">
        <div
          ref={tilt}
          onPointerMove={onMove}
          onPointerLeave={resetTilt}
          className="relative overflow-hidden rounded-panel bg-ink transition-transform duration-200 ease-out"
          style={{ boxShadow: `0 ${8 + p * 28}px ${20 + p * 50}px -20px rgba(36, 20, 40, ${0.18 + p * 0.3})` }}
        >
          <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9]">
            <img
              src={photos.greenhouse}
              alt="A glasshouse at the edge of the sea at sunset: a tabby cat asleep on a stone rail, a brass armillary beside it, lamps on, plants overhead and the sea running under the arches."
              width={564}
              height={360}
              draggable={false}
              decoding="async"
              className="absolute inset-0 size-full select-none object-cover will-change-transform"
              style={{
                transform: `translate3d(0, ${((1 - open) * 30 - open * 20).toFixed(1)}px, 0) scale(${(1.16 - open * 0.16).toFixed(3)})`,
                clipPath: `inset(${((1 - open) * 5).toFixed(2)}% round ${(24 - open * 24).toFixed(0)}px)`,
              }}
            />

            {/* Warm light from the low sun, which comes up as you scroll. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 mix-blend-screen"
              style={{
                background: 'radial-gradient(circle at 79% 46%, rgba(255, 196, 122, 0.7), rgba(255, 196, 122, 0) 58%)',
                opacity: 0.12 + open * 0.55,
              }}
            />
            {/* Lamp light, top left. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 mix-blend-screen"
              style={{
                background: 'radial-gradient(circle at 19% 33%, rgba(255, 214, 150, 0.55), rgba(255, 214, 150, 0) 26%)',
                opacity: 0.1 + open * 0.6,
              }}
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/15 to-transparent" />

            <div aria-hidden className="pointer-events-none absolute inset-0">
              <span className="absolute left-[24%] top-[30%] size-1 rotate-45 animate-float bg-white/70" />
              <span className="absolute left-[63%] top-[22%] size-1.5 rotate-45 animate-float bg-white/50" style={{ animationDelay: '-2s' }} />
              <span className="absolute left-[46%] top-[52%] size-1 rotate-45 animate-float bg-white/40" style={{ animationDelay: '-4s' }} />
            </div>

            {/* The scroll bar fills as the room opens. */}
            <div className="absolute inset-x-0 top-0 h-[3px] bg-white/15" aria-hidden>
              <div className="h-full bg-tan transition-[width] duration-150" style={{ width: `${(p * 100).toFixed(1)}%` }} />
            </div>

            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-end gap-4 p-5 sm:p-7">
              <ul className="flex flex-wrap gap-2">
                {copy.facts.map((fact, i) => {
                  const on = ramp(p, 0.5 + i * 0.07, 0.64 + i * 0.07)
                  return (
                    <li
                      key={fact}
                      className="rounded-full border border-white/25 bg-ink/70 px-3 py-1.5 text-[13px] text-paper backdrop-blur-sm"
                      style={{ opacity: on, transform: `translateY(${((1 - on) * 10).toFixed(1)}px)` }}
                    >
                      {fact}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 text-[13px] text-body">
          <span style={{ opacity: 1 - words * 0.55 }}>{copy.hint}</span>
          <span className="h-px flex-1 bg-line" aria-hidden />
          <span className="tabular-nums">{Math.round(p * 100)}%</span>
        </div>
      </div>
    </section>
  )
}
