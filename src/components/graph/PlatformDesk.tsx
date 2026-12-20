import { useEffect, useState, type FormEvent } from 'react'

const settings = {
  mafengwo: {
    name: '马蜂窝',
    prompts: ['你如何审核游记？', '如何运营创作者社群？', '蜂首榜单遇到什么困难？', '如何说服产品团队排期？', '你在马蜂窝负责什么？'],
  },
  xiaohongshu: {
    name: '小红书',
    prompts: ['直播用户调研怎么做？', '如何完成商品页面 PRD？', 'AB 测试指标怎么设计？', '达人分层试跑效果如何？', '如何平衡多项工作？'],
  },
}

type Entry = { id: string; title: string; question: string; answer: string; source: string }

type Message = { role: 'visitor' | 'guide'; text: string; sources?: string[] }

export function PlatformDesk({ platform }: { platform: keyof typeof settings }) {
  const { name, prompts } = settings[platform]
  const [entries, setEntries] = useState<Entry[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/knowledge/${platform}/entries`, { signal: controller.signal })
      .then(response => response.ok ? response.json() as Promise<Entry[]> : [])
      .then(setEntries)
      .catch(() => {})
    return () => controller.abort()
  }, [platform])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])

  async function ask(value: string) {
    const message = value.trim()
    if (!message || pending) return
    setDraft('')
    setPending(true)
    setMessages(current => [...current, { role: 'visitor', text: message }])
    try {
      const response = await fetch(`/api/knowledge/${platform}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      if (!response.ok) throw new Error('request failed')
      const data = await response.json() as { reply: string; sources: string[] }
      setMessages(current => [...current, { role: 'guide', text: data.reply, sources: data.sources }])
    } catch {
      setMessages(current => [...current, { role: 'guide', text: '知识库暂时无法连接，请稍后重试。' }])
    } finally { setPending(false) }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void ask(draft)
  }

  return (
    <section className="mt-20 border-t border-charcoal/20 pt-10" aria-labelledby="platform-title">
      <p className="font-mono text-xs tracking-[0.18em] text-burgundy">EXPERIENCE KNOWLEDGE BASE</p>
      <h2 id="platform-title" className="mt-3 font-serif text-4xl md:text-5xl">{name}经历问答</h2>
      <p className="mt-3 max-w-2xl text-charcoal/70">基于实习经历复盘与历史面试问答。选择问题或输入你想了解的内容，回答附带材料来源。</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {prompts.map(prompt => <button key={prompt} type="button" disabled={pending} onClick={() => void ask(prompt)} className="border border-charcoal/25 px-3 py-2 text-left text-sm hover:border-burgundy hover:text-burgundy disabled:opacity-50">{prompt}</button>)}
      </div>
      <div className="mt-6 space-y-4" aria-live="polite">
        {messages.map((message, index) => <div key={index} className={message.role === 'visitor' ? 'ml-auto max-w-xl bg-charcoal px-5 py-4 text-cream' : 'max-w-3xl border border-charcoal/20 px-5 py-4'}>
          <p className="mb-2 font-mono text-xs tracking-widest opacity-60">{message.role === 'visitor' ? 'YOU' : name + '经历档案'}</p>
          <p className="leading-relaxed">{message.text}</p>
        </div>)}
        {pending && <p className="text-sm">正在查找记录…</p>}
      </div>
      {entries.length > 0 && <div className="mt-10">
        <h3 className="mb-3 font-serif text-2xl">知识库目录</h3>
        {entries.map(entry => <details key={entry.id} className="border-b border-charcoal/20 py-3">
          <summary className="cursor-pointer font-medium">{entry.title}</summary>
          <p className="mt-3 text-sm text-burgundy">{entry.question}</p>
          <p className="mt-2 max-w-3xl leading-relaxed">{entry.answer}</p>
        </details>)}
      </div>}
      <form onSubmit={submit} className="mt-6 flex gap-2">
        <input value={draft} onChange={event => setDraft(event.target.value)} maxLength={500} placeholder={`输入关于${name}经历的问题`} aria-label={`关于${name}经历的问题`} className="min-w-0 flex-1 border border-charcoal/30 bg-transparent px-4 py-3" />
        <button disabled={pending || !draft.trim()} className="bg-burgundy px-5 py-3 text-cream disabled:opacity-50">提问</button>
      </form>
    </section>
  )
}
