import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'

import { Footer, Nav, Toaster } from './components/Chrome'
import { CloudLayer } from './components/CloudLayer'
import { StoreProvider } from './lib/store'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { PixelProduct } from './pages/PixelProduct'
import { PixelShop } from './pages/PixelShop'
import { Studio } from './pages/Studio'
import { Story } from './pages/Story'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

/** A thin line at the top that fills as the page is read. */
function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement
      const max = root.scrollHeight - root.clientHeight
      setProgress(max > 0 ? Math.min(1, root.scrollTop / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]">
      <div className="h-full origin-left bg-blue transition-transform duration-150 ease-out" style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}

function Pages() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route index element={<Home />} />
          <Route path="studio" element={<Studio />} />
          <Route path="story" element={<Story />} />
          <Route path="shop" element={<PixelShop />} />
          <Route path="shop/:slug" element={<PixelProduct />} />
          <Route path="custom" element={<Navigate to="/studio" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <CloudLayer />
          <ScrollToTop />
          <ScrollProgress />
          <a href="#main" className="sr-only z-[70] rounded-control bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          <Nav />
          <main id="main" tabIndex={-1} className="relative z-[1] outline-none">
            <Pages />
          </main>
          <Footer />
          <Toaster />
        </StoreProvider>
      </MotionConfig>
    </BrowserRouter>
  )
}
