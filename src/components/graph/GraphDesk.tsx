import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  askStaticGraph,
  graphStatusFromData,
  isKpopGraphData,
  type GraphAnswer,
  type GraphLink,
  type KpopGraphData,
} from '../../lib/kpopGraph'
import { publicUrl } from '../../lib/publicUrl'

type GraphMessage = {
  id: string
  role: 'guide' | 'you'
  text: string
  links?: GraphLink[]
}

const hints = [
  '我想了解 aespa',
  '我喜欢 IVE 这种风格，推荐相似的团',
  '推荐舞蹈风格的团',
  '4th Gen 有哪些团',
  'SM Entertainment 有哪些艺人',
  'FYN喜欢哪个',
]

let graphPromise: Promise<KpopGraphData> | null = null

function loadGraph() {
  if (!graphPromise) {
    graphPromise = fetch(publicUrl('/kpop-graph.json'))
      .then(async (response) => {
        if (!response.ok) throw new Error('graph missing')
        const data: unknown = await response.json()
        if (!isKpopGraphData(data)) throw new Error('graph invalid')
        return data
      })
      .catch((error: unknown) => {
        graphPromise = null
        throw error
      })
  }
  return graphPromise
}

export function GraphDesk() {
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('正在确认图谱是否接通')
  const [messages, setMessages] = useState<GraphMessage[]>([
    {
      id: 'guide',
      role: 'guide',
      text: '可以问一个艺人，也可以说你喜欢哪种风格，我按图谱里的标签推荐。没写进图谱的风格，我不会硬编。',
    },
  ])
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    loadGraph()
      .then((graph) => {
        if (!cancelled) setStatus(graphStatusFromData(graph).reply)
      })
      .catch(() => {
        if (!cancelled) setStatus('图谱数据没有载入。')
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, pending])

  async function ask(text: string) {
    const message = text.trim()
    if (!message || pending) return

    setPending(true)
    setDraft('')
    setMessages((current) => [
      ...current,
      { id: `you-${current.length}`, role: 'you', text: message },
    ])

    try {
      if (message.length > 180) {
        const data: GraphAnswer = {
          ok: false,
          connected: true,
          reply: '这句太长了。图谱认名字，不认小作文。',
        }
        setStatus(data.reply)
        setMessages((current) => [
          ...current,
          { id: `guide-${current.length}`, role: 'guide', text: data.reply },
        ])
        return
      }

      const graph = await loadGraph()
      const data = askStaticGraph(graph, message)
      setStatus(data.connected ? '图谱已接通' : data.reply)
      setMessages((current) => [
        ...current,
        {
          id: `guide-${current.length}`,
          role: 'guide',
          text: data.reply,
          links: data.links,
        },
      ])
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `guide-${current.length}`,
          role: 'guide',
          text: '这句没有送到图谱。请再试一次。',
        },
      ])
    } finally {
      setPending(false)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void ask(draft)
  }

  return (
    <section className="mt-16 border border-charcoal/20 bg-cream">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-charcoal/15 px-5 py-5 md:px-7">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-burgundy uppercase">
            Graph desk
          </p>
          <h2 className="mt-2 font-serif text-4xl tracking-tight">问这张图谱</h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-charcoal/65">{status}</p>
      </div>

      <div className="px-5 py-5 md:px-7">
        <p className="text-[11px] tracking-[0.18em] text-charcoal/50 uppercase">
          可以这样问
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {hints.map((hint) => (
            <button
              key={hint}
              type="button"
              onClick={() => void ask(hint)}
              className="border border-charcoal/25 px-3 py-2 text-left text-sm text-charcoal hover:border-burgundy hover:text-burgundy"
            >
              {hint}
            </button>
          ))}
        </div>

        <div className="mt-6 max-h-[28rem] space-y-4 overflow-y-auto pr-1">
          {messages.map((message) => (
            <div
              key={message.id}
              className={message.role === 'you' ? 'ml-8 text-right' : 'mr-8'}
            >
              <p className="text-[10px] tracking-[0.18em] text-charcoal/45 uppercase">
                {message.role === 'you' ? 'You' : 'Graph'}
              </p>
              <p className="mt-1 leading-relaxed break-words">{message.text}</p>
              {message.links && message.links.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {message.links.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block border border-charcoal/20 px-2.5 py-1 text-xs tracking-[0.08em] text-burgundy hover:border-burgundy"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
          {pending ? (
            <p className="text-sm text-charcoal/55">正在翻图谱，稍等，别催。</p>
          ) : null}
          <div ref={endRef} />
        </div>

        <form onSubmit={onSubmit} className="mt-6 flex gap-2 border-t border-charcoal/15 pt-4">
          <label className="sr-only" htmlFor="graph-question">
            向图谱提问
          </label>
          <input
            id="graph-question"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="例如：我喜欢 IVE 这种风格，推荐相似的团"
            className="min-w-0 flex-1 border border-charcoal/25 bg-transparent px-3 py-3 text-base text-charcoal outline-none placeholder:text-charcoal/35 focus:border-burgundy"
          />
          <button
            type="submit"
            disabled={pending || draft.trim() === ''}
            className="border border-charcoal bg-charcoal px-4 py-3 text-[11px] tracking-[0.18em] text-cream uppercase disabled:opacity-40"
          >
            询问
          </button>
        </form>
      </div>
    </section>
  )
}
