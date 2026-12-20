import type { Plugin } from 'vite'
import { mafengwoKnowledge, xiaohongshuKnowledge } from './platformKnowledge.ts'
import type { KnowledgeEntry } from './lvyueKnowledge.ts'

const libraries: Record<string, KnowledgeEntry[]> = {
  mafengwo: mafengwoKnowledge,
  xiaohongshu: xiaohongshuKnowledge,
}

export function answerPlatform(platform: string, question: string) {
  const entries = libraries[platform] ?? []
  const q = question.toLowerCase().replace(/a\/b/g, 'ab')
  const ranked = entries.map(entry => ({
    entry,
    score: entry.keywords.reduce((score, word) => {
      const term = word.toLowerCase().replace(/a\/b/g, 'ab')
      return score + (q.includes(term) ? (term === '马蜂窝' ? 0 : term.length > 3 ? 3 : 2) : 0)
    }, 0),
  })).sort((a, b) => b.score - a.score)
  if (!ranked[0]?.score) {
    if (/介绍|负责什么|做什么|工作范围|经历概况/.test(q)) {
      const entry = entries.find(item => item.id === (platform === 'mafengwo' ? 'role' : 'research'))
      if (entry) return { reply: platform === 'xiaohongshu' ? '我在小红书担任产品运营实习生，参与直播购物用户研究、商品页面优化与 PRD、AB 测试方案设计，以及腰尾部达人分层和成长任务试跑。' : entry.answer, sources: [entry.source] }
    }
    return { reply: '现有记录没有足够信息回答这个问题。请尝试询问目录中的具体项目。', sources: [] }
  }
  return { reply: ranked[0].entry.answer, sources: [ranked[0].entry.source] }
}

export function platformApi(): Plugin {
  return {
    name: 'platform-knowledge',
    configureServer(server) { server.middlewares.use(middleware) },
    configurePreviewServer(server) { server.middlewares.use(middleware) },
  }
}

import type { IncomingMessage, ServerResponse } from 'node:http'
function middleware(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const match = /^\/api\/knowledge\/(mafengwo|xiaohongshu)\/(entries|ask)$/.exec(req.url?.split('?')[0] ?? '')
  if (!match) return next()
  const [, platform, action] = match
  const send = (status: number, data: unknown) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(data))
  }
  if (action === 'entries' && req.method === 'GET') return send(200, libraries[platform])
  if (action !== 'ask' || req.method !== 'POST') return send(405, { error: '请求方法不支持' })
  let body = ''
  let tooLarge = false
  req.on('data', (chunk: Buffer) => {
    if (tooLarge) return
    body += chunk.toString()
    if (body.length > 4096) { tooLarge = true; send(413, { error: '问题过长' }) }
  })
  req.on('end', () => {
    if (tooLarge) return
    try {
      const message: unknown = JSON.parse(body).message
      if (typeof message !== 'string' || !message.trim() || message.length > 500) return send(400, { error: '请输入 500 字以内的问题' })
      send(200, answerPlatform(platform, message))
    } catch { send(400, { error: '请求格式不正确' }) }
  })
}
