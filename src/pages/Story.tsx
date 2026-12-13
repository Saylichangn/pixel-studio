import { ArrowRight } from 'lucide-react'

import { ButtonLink, ScriptTitle, Signature } from '../components/ui'
import { brand, photos, story } from '../content'
import { useTitle } from '../lib/title'

export function Story() {
  useTitle('About')
  return (
    <div className="pt-14 sm:pt-20">
      <header className="mx-auto max-w-[640px] px-4 text-center">
        <ScriptTitle>{story.title}</ScriptTitle>
        <p className="mt-5 text-[20px] leading-relaxed text-body sm:text-[22px]">{story.lead}</p>
        <Signature name={brand.maker} className="mt-6" />
      </header>

      <figure className="mx-auto mt-14 max-w-[980px] px-4 sm:px-6">
        <div className="group overflow-hidden rounded-panel bg-ink">
          <img
            src={photos.pixelSundown}
            alt="Sundown, a pixel scene of a pavilion on a cliff above water"
            width={602}
            height={312}
            className="block w-full transition-transform duration-700 ease-out [image-rendering:pixelated] group-hover:scale-[1.025]"
          />
        </div>
        <figcaption className="mt-3 text-center text-[14px] text-muted">Sundown, two weeks of evenings.</figcaption>
      </figure>

      <section className="mx-auto mt-16 max-w-[560px] space-y-6 px-4 text-[18px] leading-[1.7] text-body sm:text-[19px]">
        {story.paragraphs.map((p) => (
          <p key={p.slice(0, 20)}>{p}</p>
        ))}
      </section>

      <section aria-label="In numbers" className="mx-auto mt-16 grid max-w-[880px] gap-3 px-4 sm:grid-cols-3">
        {story.stats.map((s) => (
          <div key={s.label} className="doodle-bg rounded-card px-6 py-7 text-center transition-transform duration-300 hover:-translate-y-1 hover:shadow-card">
            <p className="font-script text-[64px] font-bold leading-none text-ink">{s.value}</p>
            <p className="mt-2 text-[15px] text-body">{s.label}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="process" className="mx-auto mt-24 grid max-w-[1120px] items-center gap-10 px-4 sm:px-6 md:grid-cols-2 md:gap-14">
        <div>
          <ScriptTitle as="h2" size="md">
            <span id="process">{story.processTitle}</span>
          </ScriptTitle>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {story.process.map((s, i) => (
              <li key={s.title} className="rounded-card border border-line bg-paper p-5">
                <span aria-hidden className="font-hand text-[22px] text-tan-text">
                  0{i + 1}
                </span>
                <h3 className="mt-1 text-[17px] font-semibold text-ink">{s.title}</h3>
                <p className="mt-1 text-[15px] text-body">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <img
          src={photos.pixelGate}
          alt="The gate, a pixel scene of a red gate by water at night"
          width={602}
          height={312}
          loading="lazy"
          className="block w-full rounded-panel bg-ink transition-transform duration-500 ease-out hover:scale-[1.015] [image-rendering:pixelated]"
        />
      </section>

      <section aria-labelledby="story-cta" className="mx-auto mt-24 max-w-[720px] px-4">
        <div className="doodle-bg rounded-panel px-6 py-12 text-center">
          <ScriptTitle as="h2" size="md">
            <span id="story-cta">{story.ctaTitle}</span>
          </ScriptTitle>
          <p className="mx-auto mt-3 max-w-sm text-[17px] text-body">{story.ctaBody}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/studio" variant="blue">
              {story.ctaButton} <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink to="/" variant="secondary">
              {story.shopButton}
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  )
}
