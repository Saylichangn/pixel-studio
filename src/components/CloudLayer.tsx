import { useEffect, useRef } from 'react'

/** Pixel clouds behind the whole page. They slide to the right as the page
 *  scrolls down; CSS eases each step so the drift stays soft. */
export function CloudLayer() {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const node = layer.current
    if (!node) return

    const onScroll = () => {
      node.style.backgroundPositionX = `${(window.scrollY * 0.22).toFixed(1)}px`
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return <div ref={layer} aria-hidden className="cloud-layer" />
}
