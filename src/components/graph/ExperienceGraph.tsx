import type { KnowledgeEntry } from '../../data/platformKnowledge'

const positions = [
  { x: 20, y: 20 },
  { x: 80, y: 20 },
  { x: 15, y: 72 },
  { x: 50, y: 86 },
  { x: 85, y: 72 },
]

export function ExperienceGraph({
  name, entries, selectedId, onSelect,
}: {
  name: string
  entries: KnowledgeEntry[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const selected = entries.find(entry => entry.id === selectedId)
  const related = selected
    ? entries.filter(entry => entry.id !== selected.id && (
      entry.source === selected.source ||
      entry.keywords.some(word => selected.keywords.includes(word))
    ))
    : []

  return (
    <section className="mt-10" aria-labelledby="experience-graph-title">
      <h3 id="experience-graph-title" className="font-serif text-3xl">{name}知识图谱</h3>
      <p className="mt-2 text-sm text-charcoal/70">选择一个主题，查看关联关键词、资料来源和对应问答。</p>
      <div className="relative mt-5 h-[340px] border border-charcoal/20 bg-cream md:h-[390px]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {entries.map((entry, index) => {
            const position = positions[index]
            if (!position) return null
            return <line key={entry.id} x1="50" y1="45" x2={position.x} y2={position.y}
              stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke"
              className={entry.id === selectedId ? 'text-burgundy' : 'text-charcoal/25'} />
          })}
        </svg>
        <div className="absolute left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-charcoal px-4 py-3 text-sm text-cream">{name}</div>
        {entries.map((entry, index) => {
          const position = positions[index]
          if (!position) return null
          return <button key={entry.id} type="button" aria-pressed={entry.id === selectedId}
            onClick={() => onSelect(entry.id)}
            style={{ left: `${position.x}%`, top: `${position.y}%` }}
            className={`absolute max-w-[30%] -translate-x-1/2 -translate-y-1/2 border px-2 py-2 text-center text-xs md:px-3 md:text-sm ${entry.id === selectedId ? 'border-burgundy bg-burgundy text-cream' : 'border-charcoal/30 bg-cream text-charcoal hover:border-burgundy'}`}>
            {entry.title}
          </button>
        })}
      </div>
      {selected && <div className="mt-4 border-l-2 border-burgundy pl-4">
        <p className="text-sm text-charcoal/70">关联关键词</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {selected.keywords.map(word => <span key={word} className="border border-charcoal/20 px-2 py-1 text-xs">{word}</span>)}
        </div>
        {related.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-charcoal/70">关联主题</span>
          {related.map(entry => <button key={entry.id} type="button" onClick={() => onSelect(entry.id)} className="text-burgundy underline">{entry.title}</button>)}
        </div>}
        <p className="mt-3 text-sm text-charcoal/70">资料来源 · {selected.source}</p>
      </div>}
    </section>
  )
}
