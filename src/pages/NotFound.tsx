import { ButtonLink, ScriptTitle } from '../components/ui'
import { notFound, photos } from '../content'
import { useTitle } from '../lib/title'

export function NotFound() {
  useTitle('Page not found')
  return (
    <section className="mx-auto flex max-w-[640px] flex-col items-center px-4 pt-16 text-center sm:pt-24">
      <img
        src={photos.pixelGate}
        alt=""
        width={602}
        height={312}
        className="w-[280px] rotate-[-3deg] rounded-card bg-ink shadow-card [image-rendering:pixelated]"
      />
      <p className="mt-4 font-hand text-[22px] tracking-[0.06em] text-muted">404</p>
      <ScriptTitle className="mt-1">{notFound.title}</ScriptTitle>
      <p className="mt-4 max-w-sm text-[18px] text-body">{notFound.body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">{notFound.home}</ButtonLink>
        <ButtonLink to="/studio" variant="secondary">
          {notFound.shop}
        </ButtonLink>
      </div>
    </section>
  )
}
