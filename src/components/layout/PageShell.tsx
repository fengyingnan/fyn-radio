import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLocation, useOutlet } from 'react-router'
import { ContactCircles } from '../about/ContactCircles'
import { Crt } from './Crt'
import { Grain } from './Grain'
import { SiteFooter } from './SiteFooter'
import { SiteNav } from './SiteNav'
import {
  STACK_MS,
  holdStackedCopy,
  notifyStackedCopy,
  releaseStackedCopy,
} from './stackedTransition'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelectorAll('[data-page-sheet]').forEach((sheet) => {
      sheet.scrollTop = 0
    })
  }, [pathname])

  return null
}

function AnimatedPage() {
  const location = useLocation()
  const outlet = useOutlet()
  const reduce = useReducedMotion()
  const seenPath = useRef(location.pathname)
  const navigated = useRef(false)
  const [sheetSettled, setSheetSettled] = useState(true)

    if (seenPath.current !== location.pathname) {
    seenPath.current = location.pathname
    navigated.current = true
    if (!reduce) holdStackedCopy()
  }

  useLayoutEffect(() => {
    if (!navigated.current) return
    if (reduce) {
      setSheetSettled(true)
      releaseStackedCopy()
      return
    }
    setSheetSettled(false)
    notifyStackedCopy()
    const timer = window.setTimeout(() => {
      setSheetSettled(true)
      releaseStackedCopy()
    }, STACK_MS)
    return () => window.clearTimeout(timer)
  }, [location.pathname, reduce])

  const slide = navigated.current && !reduce

  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={location.pathname}
        data-page-sheet=""
        className={`fixed inset-0 z-10 h-svh w-screen ${
          slide && !sheetSettled ? 'overflow-hidden' : 'overflow-y-auto'
        }`}
        initial={slide ? { y: '100%' } : false}
        animate={{ y: '0%' }}
        exit={reduce ? undefined : { y: '-100%' }}
        transition={{ duration: reduce ? 0 : STACK_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
        style={{ zIndex: 20 }}
      >
        {outlet}
      </motion.div>
    </AnimatePresence>
  )
}

export function PageShell() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  const about = pathname === '/about'

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-charcoal text-cream">
      <ScrollToTop />
      <SiteNav />
      <ContactCircles />
      <main id="content" className="relative min-h-svh overflow-hidden">
        <AnimatedPage />
      </main>
      {home || about ? null : <SiteFooter />}
      <Crt />
      <Grain />
    </div>
  )
}
