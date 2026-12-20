import { Link, useParams } from 'react-router'
import { PlatformDesk } from '../components/graph/PlatformDesk'
import { LvyueDesk } from '../components/graph/LvyueDesk'
import { GraphDesk } from '../components/graph/GraphDesk'
import { PageCopy } from '../components/layout/PageCopy'
import { InteractiveSleeve } from '../components/records/RecordItem'
import { getNeighbors, getProject } from '../data/projects'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { publicUrl } from '../lib/publicUrl'
import { NotFound } from './NotFound'

export function ProjectDetail() {
  const { slug } = useParams()
  const project = slug ? getProject(slug) : undefined
  const neighbors = project ? getNeighbors(project.slug) : null

  useDocumentTitle(
    project ? `${project.title} — FYN RADIO` : 'Off Air — FYN RADIO',
  )

  if (!project || !neighbors) return <NotFound />

  return (
    <article className="min-h-svh bg-cream pt-16 text-charcoal">
      <PageCopy className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-20">
        <Link
          to="/records"
          className="text-[11px] tracking-[0.22em] text-burgundy uppercase"
        >
          ← All records
        </Link>
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:order-2 lg:col-span-5 lg:col-start-8">
            <p className="text-[11px] tracking-[0.22em] text-burgundy uppercase">
              {project.catalog}
            </p>
            <h1 className="mt-3 font-serif text-[clamp(3.2rem,6vw,5.4rem)] leading-[0.9] tracking-tight">
              {project.title}
            </h1>
            <p className="mt-4 text-[12px] tracking-[0.18em] text-charcoal/55 uppercase">
              {project.category}
              <span className="mx-2 text-umber">·</span>
              {project.year}
              <span className="mx-2 text-umber">·</span>
              {project.role}
            </p>
            <p className="mt-8 font-serif text-2xl leading-snug italic">
              {project.summary}
            </p>
            <p className="mt-6 max-w-prose leading-relaxed whitespace-pre-line text-charcoal/80">
              {project.description}
            </p>
            {project.link ? (
              <a
                href={publicUrl(project.link)}
                target={project.download ? undefined : '_blank'}
                rel={project.download ? undefined : 'noreferrer'}
                download={project.download}
                className="mt-8 inline-flex items-center justify-between gap-8 bg-charcoal px-4 py-3 text-[11px] font-medium tracking-[0.22em] text-cream uppercase transition-colors hover:bg-burgundy"
              >
                <span>{project.linkLabel ?? 'Open'}</span>
                <svg viewBox="0 0 24 12" className="h-3 w-6" aria-hidden="true">
                  <path
                    d="M0 6h22M16 1l6 5-6 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </a>
            ) : null}
            <p className="mt-8 font-mono text-xs tracking-[0.14em] text-charcoal/60">
              {project.catalog} · {project.frequency} FM
            </p>
          </div>
          <div className="lg:order-1 lg:col-span-6">
            <InteractiveSleeve project={project} className="max-w-xl" />
          </div>
        </div>

        {project.video ? (
          <section className="mt-16 border-t border-charcoal/15 pt-10">
            <p className="text-[11px] tracking-[0.22em] text-burgundy uppercase">
              Playthrough
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight">实机演示</h2>
            <video
              className="mt-6 aspect-[1280/692] w-full bg-charcoal"
              controls
              playsInline
              preload="metadata"
              poster={project.poster ? publicUrl(project.poster) : undefined}
            >
              <source src={publicUrl(project.video)} type="video/mp4" />
            </video>
          </section>
        ) : null}

        {project.slug === 'kpop-graph' ? <GraphDesk /> : null}
        {project.slug === 'lvyue' ? <LvyueDesk /> : null}
        {(project.slug === 'mafengwo' || project.slug === 'xiaohongshu') && <PlatformDesk key={project.slug} platform={project.slug} />}

        <div className="mt-20 grid border-t border-charcoal/15 sm:grid-cols-2">
          {neighbors.prev.slug !== project.slug ? (
            <Link
              to={`/project/${neighbors.prev.slug}`}
              className="group border-b border-charcoal/15 py-8 sm:border-r sm:border-b-0 sm:pr-8"
            >
              <span className="text-[10px] tracking-[0.22em] text-charcoal/50 uppercase">
                Previous
              </span>
              <span className="mt-2 block font-serif text-3xl tracking-tight group-hover:italic">
                {neighbors.prev.title}
              </span>
            </Link>
          ) : null}
          {neighbors.next.slug !== project.slug ? (
            <Link
              to={`/project/${neighbors.next.slug}`}
              className="group py-8 sm:pl-8 sm:text-right"
            >
              <span className="text-[10px] tracking-[0.22em] text-charcoal/50 uppercase">
                Next
              </span>
              <span className="mt-2 block font-serif text-3xl tracking-tight group-hover:italic">
                {neighbors.next.title}
              </span>
            </Link>
          ) : null}
        </div>
      </PageCopy>
    </article>
  )
}
