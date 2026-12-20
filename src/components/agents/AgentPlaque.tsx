import type { Agent } from '../../data/agents'

export function AgentPlaque({
  agent,
  desk,
  selected,
  onSelect,
}: {
  agent: Agent
  desk: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      id={`agent-${agent.id}`}
      type="button"
      aria-expanded={selected}
      aria-controls={selected ? 'channel' : undefined}
      onClick={onSelect}
      className={`flex min-h-[440px] w-full cursor-pointer flex-col border px-6 py-7 text-left transition-colors ${
        selected
          ? 'border-cream bg-cream text-forest'
          : 'border-cream/25 text-cream hover:border-cream'
      }`}
    >
      <span
        className="block h-1 w-14"
        style={{ background: selected ? '#263A2D' : agent.signal }}
      />
      <div className="mt-6 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase">
        <span>{agent.callSign}</span>
        <span>Desk {desk}</span>
      </div>
      <h2 className="mt-10 font-serif text-5xl leading-none tracking-tight">
        {agent.name}
      </h2>
      <p className="mt-3 text-[12px] tracking-[0.16em] uppercase">{agent.role}</p>
      <p className="mt-6 max-w-[18ch] font-serif text-2xl italic leading-snug">
        {agent.motto}
      </p>
      <p className="mt-5 max-w-[32ch] text-sm leading-relaxed opacity-75">
        {agent.summary}
      </p>
      <p className="mt-auto pt-8 font-mono text-xs">{agent.frequency} FM</p>
      <p className="mt-4 text-[10px] tracking-[0.22em] uppercase">
        {selected ? 'Close channel' : 'Open channel'}
      </p>
    </button>
  )
}
