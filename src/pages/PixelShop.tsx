import { ArrowRight, Search, X } from 'lucide-react'
import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { Link, useSearchParams } from 'react-router'

import { ButtonLink, Chip, EmptyState, InlineSelect, ScriptTitle } from '../components/ui'
import { brand, photos, pixelShop as copy, scenePrice, scenes, type Scene } from '../content'
import { useTitle } from '../lib/title'
import { money } from '../lib/money'

const moods = [...new Set(scenes.map((s) => s.mood))]

type Sparkle = { id: number; x: number; y: number }

function ShopCard({ scene, index }: { scene: Scene; index: number }) {
  const frame = useRef<HTMLDivElement>(null)
  const [sparkles, setSparkles] = useState<Sparkle[]>([])
  const [glow, setGlow] = useState({ x: 0, y: 0, on: false })
  const seq = useRef(0)
  const last = useRef(0)

  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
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
    setSparkles((all) => [...all.slice(-8), { id, x: e.clientX - rect.left, y: e.clientY - rect.top }])
  }

  const reset = () => {
    if (frame.current) frame.current.style.transform = ''
    setGlow((g) => ({ ...g, on: false }))
  }

  return (
    <article className="animate-rise group" style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}>
      <Link to={`/shop/${scene.slug}`} onPointerMove={onMove} onPointerLeave={reset} className="block">
        <div
          ref={frame}
          className="relative overflow-hidden rounded-panel bg-ink shadow-card transition-transform duration-200 ease-out"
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
          <span className="absolute left-3 top-3 z-[3] rounded-chip bg-ink/80 px-3 py-1 text-[12px] font-semibold text-white">
            {scene.mood}
          </span>
          {sparkles.map((s) => (
            <span key={s.id} aria-hidden className="sparkle" style={{ left: s.x, top: s.y }} />
          ))}
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <h3 className="truncate font-script text-[30px] font-bold leading-none text-ink">{scene.title}</h3>
          <span className="text-[15px] font-semibold tabular-nums text-ink">{money(scenePrice(scene.slug))}</span>
        </div>
        <p className="mt-0.5 text-[14px] text-muted">{scene.place}</p>
      </Link>
    </article>
  )
}

export function PixelShop() {
  useTitle('Shop')
  const [params, setParams] = useSearchParams()
  const mood = params.get('mood') ?? ''
  const sort = params.get('sort') ?? 'new'
  const q = params.get('q') ?? ''

  const set = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (!value || (key === 'sort' && value === 'new')) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const out = scenes.filter(
      (s) => (!mood || s.mood === mood) && (!needle || `${s.title} ${s.body} ${s.place}`.toLowerCase().includes(needle)),
    )
    return out.sort((a, b) =>
      sort === 'low'
        ? scenePrice(a.slug) - scenePrice(b.slug)
        : sort === 'high'
          ? scenePrice(b.slug) - scenePrice(a.slug)
          : 0,
    )
  }, [mood, sort, q])

  const filtered = Boolean(mood || q)

  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-14 sm:px-6 sm:pt-20">
      <header className="text-center">
        <ScriptTitle>{copy.title}</ScriptTitle>
        <p className="mx-auto mt-4 max-w-[520px] text-[18px] text-body">{copy.lede}</p>
      </header>

      <div className="mt-10 flex flex-col gap-4">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0" role="group" aria-label={copy.mood}>
          <Chip selected={mood === ''} onClick={() => set('mood', null)} className="shrink-0">
            {copy.all}
          </Chip>
          {moods.map((m) => (
            <Chip key={m} selected={mood === m} onClick={() => set('mood', m)} className="shrink-0">
              {m}
            </Chip>
          ))}
        </div>
        <div className="flex flex-col items-stretch justify-between gap-3 border-y border-line py-3 sm:flex-row sm:items-center">
          <label className="relative flex-1 sm:max-w-[320px]">
            <span className="sr-only">{copy.search}</span>
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => set('q', e.target.value)}
              placeholder={copy.search}
              className="h-10 w-full rounded-control border border-line-strong bg-page pl-11 pr-4 text-[15px] text-ink placeholder:text-faint hover:border-ink focus:border-blue focus:outline-none focus:shadow-[0_0_0_3px_var(--color-blue-soft)]"
            />
          </label>
          <InlineSelect label="Sort" value={sort} onChange={(e) => set('sort', e.target.value)}>
            {copy.sort.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </InlineSelect>
        </div>
        <div className="flex items-center justify-between text-[14px] text-muted" aria-live="polite">
          <span>{copy.count(list.length)}</span>
          {filtered && (
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="round inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-medium text-muted hover:bg-cream hover:text-ink"
            >
              <X aria-hidden className="size-4" /> {copy.clear}
            </button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={copy.emptyTitle} body={copy.emptyBody}>
            <ButtonLink to="/shop" variant="blue">
              {copy.emptyCta}
            </ButtonLink>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 columns-1 gap-6 sm:columns-2">
          {list.map((scene, i) => (
            <div key={scene.slug} className="mb-10 break-inside-avoid">
              <ShopCard scene={scene} index={i} />
            </div>
          ))}
        </div>
      )}

      <section className="mx-auto mt-20 max-w-[720px]">
        <div className="doodle-bg rounded-panel px-6 py-10 text-center">
          <p className="font-script text-[36px] font-bold leading-none text-ink">Want one made for you?</p>
          <p className="mx-auto mt-2 max-w-md text-[16px] text-body">
            Send a place, a room or a memory. The studio turns it into squares.
          </p>
          <div className="mt-5 flex justify-center">
            <ButtonLink to="/studio" variant="blue">
              Open the studio <ArrowRight aria-hidden />
            </ButtonLink>
          </div>
          <p className="mt-4 text-[13px] text-muted">
            Questions? <a className="text-link" href={`mailto:${brand.email}`}>{brand.email}</a>
          </p>
        </div>
      </section>
    </div>
  )
}
