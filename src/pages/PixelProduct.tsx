import { ArrowLeft, Check, Download, Mail } from 'lucide-react'
import { useRef, type PointerEvent } from 'react'
import { Link, useParams } from 'react-router'

import { PaletteRow } from '../components/Gallery'
import { ButtonLink, EmptyState, ScriptTitle, buttonClass } from '../components/ui'
import { brand, photos, pixelProduct as copy, pixelShop, scenePrice, scenes, type Scene } from '../content'
import { money } from '../lib/money'
import { useTitle } from '../lib/title'

function BigPicture({ scene }: { scene: Scene }) {
  const frame = useRef<HTMLDivElement>(null)

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = frame.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transform = `perspective(1000px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg) scale(1.01)`
  }

  const reset = () => {
    if (frame.current) frame.current.style.transform = ''
  }

  return (
    <div className="doodle-bg rounded-panel p-3 shadow-card sm:p-5">
      <div
        ref={frame}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="group overflow-hidden rounded-card bg-ink transition-transform duration-200 ease-out"
      >
        <img
          src={photos[scene.photo]}
          alt={`${scene.title}, a pixel scene of ${scene.place.toLowerCase()}`}
          width={602}
          height={312}
          className="kenburns block w-full [image-rendering:pixelated]"
        />
      </div>
    </div>
  )
}

export function PixelProduct() {
  const { slug = '' } = useParams()
  const scene = scenes.find((s) => s.slug === slug)
  useTitle(scene?.title ?? 'Not found')

  if (!scene) {
    return (
      <div className="mx-auto max-w-[720px] px-4 pt-16">
        <EmptyState title={copy.notFoundTitle} body={copy.notFoundBody}>
          <ButtonLink to="/shop">{copy.back}</ButtonLink>
        </EmptyState>
      </div>
    )
  }

  const price = scenePrice(scene.slug)
  const mailto = `mailto:${brand.email}?subject=${encodeURIComponent(copy.buySubject(scene.title))}&body=${encodeURIComponent(`Hi Sayli,\n\nI would like to buy "${scene.title}".\n\nMy name:\nWhere to send the print:\n`)}`
  const related = scenes.filter((s) => s.slug !== scene.slug).slice(0, 3)

  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-8 sm:px-6 sm:pt-12">
      <Link
        to="/shop"
        className="round inline-flex h-10 items-center gap-1.5 rounded-full pr-3 text-[15px] font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-[18px]" /> {copy.back}
      </Link>

      <div className="mt-4 grid gap-10 md:grid-cols-[1.05fr_1fr] md:gap-14">
        <div className="md:sticky md:top-24 md:self-start">
          <BigPicture scene={scene} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <PaletteRow src={photos[scene.photo]} />
            <span className="text-[13px] text-muted">{scene.mood}</span>
          </div>
        </div>

        <div>
          <ScriptTitle size="md" className="!leading-[1]">{scene.title}</ScriptTitle>
          <p className="mt-2 text-[15px] text-muted">{scene.place}</p>
          <p className="mt-4 text-[24px] font-semibold text-ink tabular-nums">{money(price)}</p>
          <p className="mt-1 text-[14px] text-muted">{copy.priceNote}</p>
          <p className="mt-4 text-[18px] leading-relaxed text-body">{scene.body}</p>

          <ul className="mt-6 space-y-2.5 border-t border-line pt-6">
            {copy.details.map((line) => (
              <li key={line} className="flex gap-3 text-[15px] text-body">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-green" />
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={mailto} className={buttonClass('primary', 'lg', 'min-w-[190px] flex-1 sm:flex-none')}>
              <Mail aria-hidden /> {copy.buy}
            </a>
            <a
              href={photos[scene.photo]}
              download={`${scene.slug}.webp`}
              className="inline-flex h-14 items-center gap-2 rounded-control border border-line-strong bg-paper px-6 text-[16px] font-semibold text-ink transition-colors hover:bg-cream"
            >
              <Download aria-hidden className="size-[18px]" /> {copy.save}
            </a>
          </div>

          <p className="mt-4 text-[14px] text-muted">
            Or write to <a className="text-link" href={`mailto:${brand.email}`}>{brand.email}</a>.
          </p>
        </div>
      </div>

      <section aria-labelledby="related" className="mt-24">
        <ScriptTitle as="h2" size="md">
          <span id="related">{copy.related}</span>
        </ScriptTitle>
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-3">
          {related.map((s) => (
            <Link key={s.slug} to={`/shop/${s.slug}`} className="group block">
              <div className="overflow-hidden rounded-panel bg-ink shadow-card">
                <img
                  src={photos[s.photo]}
                  alt={`${s.title}, a pixel scene of ${s.place.toLowerCase()}`}
                  width={602}
                  height={312}
                  loading="lazy"
                  className="block w-full transition-transform duration-700 ease-out [image-rendering:pixelated] group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <h3 className="min-w-0 truncate font-script text-[27px] font-bold leading-none text-ink">{s.title}</h3>
                <span className="shrink-0 text-[14px] font-semibold tabular-nums text-ink">{money(scenePrice(s.slug))}</span>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-10 text-[15px] text-muted">
          <Link to="/shop" className="text-link">
            {pixelShop.title}
          </Link>{' '}
          · {pixelShop.count(scenes.length)}
        </p>
      </section>
    </div>
  )
}
