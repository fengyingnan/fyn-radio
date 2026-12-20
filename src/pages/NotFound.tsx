import { PageCopy } from '../components/layout/PageCopy'
import { Eyebrow } from '../components/ui/Eyebrow'
import { StationLink } from '../components/ui/StationLink'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFound() {
  useDocumentTitle('Off Air — FYN RADIO')

  return (
    <section className="flex min-h-svh flex-col justify-center bg-charcoal px-5 py-24 pt-28 text-cream">
      <PageCopy className="mx-auto w-full max-w-[1440px] md:px-5">
        <Eyebrow>Off air</Eyebrow>
        <h1 className="mt-4 max-w-3xl font-serif text-[clamp(3rem,7vw,5.5rem)] leading-[0.92] tracking-tight">
          This frequency is silent.
        </h1>
        <p className="mt-6 max-w-md leading-relaxed text-cream/70">
          Nothing is scheduled on this address.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <StationLink to="/">Return home</StationLink>
          <StationLink to="/records" tone="ghost">
            Browse records
          </StationLink>
        </div>
      </PageCopy>
    </section>
  )
}
