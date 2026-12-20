import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { StickerTrail } from '../components/home/StickerTrail'
import { WatchingPortrait } from '../components/home/WatchingPortrait'
import { PageCopy } from '../components/layout/PageCopy'
import { Eyebrow } from '../components/ui/Eyebrow'
import { StationLink } from '../components/ui/StationLink'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { publicUrl } from '../lib/publicUrl'

export function Home() {
  const navigate = useNavigate()
  useDocumentTitle('FYN RADIO')

  useEffect(() => {
    let wheel = 0
    let touchY = 0
    let sent = false

    const goRecords = () => {
      if (sent) return
      if (document.body.style.overflow === 'hidden') return
      sent = true
      navigate('/records')
    }

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY <= 0) {
        wheel = 0
        return
      }
      wheel += event.deltaY
      if (wheel > 48) goRecords()
    }

    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0
    }

    const onTouchEnd = (event: TouchEvent) => {
      const endY = event.changedTouches[0]?.clientY ?? touchY
      if (touchY - endY > 48) goRecords()
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 'PageDown') goRecords()
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [navigate])

  return (
    <section className="relative h-svh overflow-hidden bg-[#140814] text-cream">
      <WatchingPortrait />
      <StickerTrail />
      <PageCopy className="pointer-events-none absolute inset-0 z-10 mx-auto flex h-svh w-full max-w-[1440px] flex-col px-5 pt-16 pb-8 text-cream md:px-10">
        <div className="mt-auto flex flex-1 items-end py-8 md:mt-0 md:items-center md:py-10">
          <div className="pointer-events-auto max-w-xl bg-[#140814]/55 px-0 py-4 md:bg-transparent md:py-0">
            <Eyebrow>Station ident</Eyebrow>
            <h1 className="y2k-slam mt-4 font-serif text-[clamp(3.4rem,8vw,7rem)] leading-[0.88]">
              FYN is
              <br />
              <span>on the air.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#F5D547] md:text-lg">
              Knowledge isn't free, you should pay attention.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3">
              <StationLink to="/records">Explore My Records 【作品集】</StationLink>
              <a
                href={publicUrl('/fyn-resume.pdf')}
                download="冯樱楠-个人简历.pdf"
                className="inline-flex items-center justify-between gap-8 border border-cream/40 px-4 py-3 text-[11px] font-medium tracking-[0.22em] text-cream uppercase transition-colors hover:border-cream hover:bg-cream hover:text-charcoal"
              >
                <span>Download 个人简历</span>
                <svg viewBox="0 0 24 12" className="h-3 w-6" aria-hidden="true">
                  <path
                    d="M12 0v10M7 6l5 5 5-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </PageCopy>
    </section>
  )
}
