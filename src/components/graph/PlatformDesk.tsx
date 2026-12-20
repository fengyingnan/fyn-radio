import { useEffect, useState, type FormEvent } from 'react'
import { answerPlatform, platformLibraries, type Platform } from '../../lib/platformKnowledge'
import { ExperienceGraph } from './ExperienceGraph'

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

type Message = { role: 'visitor' | 'guide'; text: string; sources?: string[] }

export function PlatformDesk({ platform }: { platform: Platform }) {
  const { name, prompts } = settings[platform]
  const entries = platformLibraries[platform]
  const [selectedId, setSelectedId] = useState<string>(() => {
    const id = new URLSearchParams(window.location.search).get('question')
    return entries.find(entry => entry.id === id)?.id ?? entries[0].id
  })
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const selected = entries.find(entry => entry.id === selectedId) ?? entries[0]

  useEffect(() => {
    if (window.location.hash === '#knowledge-answer') {
      document.getElementById('knowledge-answer')?.scrollIntoView()
    }
  }, [])

  function selectEntry(id: string) {
    setSelectedId(id)
    const url = new URL(window.location.href)
    url.searchParams.set('question', id)
    url.hash = 'knowledge-answer'
    window.history.replaceState(window.history.state, '', url)
  }

  function ask(value: string) {
    const message = value.trim()
    if (!message) return
    const result = answerPlatform(platform, message)
    setDraft('')
    setMessages(current => [...current,
      { role: 'visitor', text: message },
      { role: 'guide', text: result.reply, sources: result.sources },
    ])
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    ask(draft)
  }

  const shareUrl = new URL(window.location.href)
  shareUrl.searchParams.set('question', selected.id)
  shareUrl.hash = 'knowledge-answer'

  return (
    <section className="mt-20 border-t border-charcoal/20 pt-10" aria-labelledby="platform-title">
      <p className="font-mono text-xs tracking-[0.18em] text-burgundy">EXPERIENCE KNOWLEDGE BASE</p>
      <h2 id="platform-title" className="mt-3 font-serif text-4xl md:text-5xl">{name}经历问答</h2>
      <p className="mt-3 max-w-2xl text-charcoal/70">基于实习经历复盘与历史面试问答。选择问题或输入你想了解的内容，回答附带材料来源。</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {prompts.map(prompt => <button key={prompt} type="button" onClick={() => ask(prompt)} className="border border-charcoal/25 px-3 py-2 text-left text-sm hover:border-burgundy hover:text-burgundy">{prompt}</button>)}
      </div>
      <div className="mt-6 space-y-4" aria-live="polite">
        {messages.map((message, index) => <div key={index} className={message.role === 'visitor' ? 'ml-auto max-w-xl bg-charcoal px-5 py-4 text-cream' : 'max-w-3xl border border-charcoal/20 px-5 py-4'}>
          <p className="mb-2 font-mono text-xs tracking-widest opacity-60">{message.role === 'visitor' ? 'YOU' : name + '经历档案'}</p>
          <p className="leading-relaxed">{message.text}</p>
          {!!message.sources?.length && <p className="mt-3 text-xs text-charcoal/60">资料来源 · {message.sources.join('、')}</p>}
        </div>)}
      </div>
      <form onSubmit={submit} className="mt-6 flex gap-2">
        <input value={draft} onChange={event => setDraft(event.target.value)} maxLength={500} placeholder={`输入关于${name}经历的问题`} aria-label={`关于${name}经历的问题`} className="min-w-0 flex-1 border border-charcoal/30 bg-transparent px-4 py-3" />
        <button disabled={!draft.trim()} className="bg-burgundy px-5 py-3 text-cream disabled:opacity-50">提问</button>
      </form>
      <ExperienceGraph name={name} entries={entries} selectedId={selectedId} onSelect={selectEntry} />
      <div className="mt-10">
        <h3 className="mb-3 font-serif text-3xl">知识库目录</h3>
        <div className="flex flex-wrap gap-2">
          {entries.map(entry => <button key={entry.id} type="button" aria-pressed={entry.id === selectedId}
            onClick={() => selectEntry(entry.id)}
            className={`border px-3 py-2 text-sm ${entry.id === selectedId ? 'border-burgundy text-burgundy' : 'border-charcoal/25 hover:border-burgundy'}`}>{entry.title}</button>)}
        </div>
        <article id="knowledge-answer" className="mt-5 max-w-3xl border border-charcoal/20 px-5 py-5">
          <p className="font-mono text-xs tracking-widest text-burgundy">问答档案</p>
          <h4 className="mt-2 font-serif text-2xl">{selected.question}</h4>
          <p className="mt-3 leading-relaxed">{selected.answer}</p>
          <p className="mt-4 text-xs text-charcoal/60">资料来源 · {selected.source}</p>
          <a href={shareUrl.toString()} className="mt-3 inline-block text-sm text-burgundy underline">此问答的分享链接</a>
        </article>
      </div>
    </section>
  )
}
