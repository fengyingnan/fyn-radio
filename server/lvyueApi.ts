import type { Plugin } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { lvyueKnowledge } from './lvyueKnowledge.ts'

const groups: Record<string, string[]> = {
  aigc: ['人工智能', 'ai生成', 'aigc', '39.6', 'occ', '文案', '差异化'],
  funnel: ['转化率', '转化低', '高流量', '高曝光', '漏斗', '下单', '支付', '差评'],
  channel: ['活动', '物料', '渠道', '核对', '上线'],
  pricing: ['定价', '调价', '业主', '节假日', '预埋'],
  priority: ['日报', '周报', '优先级', '时间管理', '多任务'],
  collaboration: ['产研', 'excel', '自动录入', '库存', '跨部门'],
  role: ['职责', '负责什么', '做什么', '管培生', '介绍一下'],
  learning: ['收获', '成长', '学到', '反思'],
}

export function answerLvyue(question: string) {
  const q = question.toLowerCase().trim()
  const ranked = lvyueKnowledge.map(entry => {
    const direct = entry.keywords.filter(k => q.includes(k.toLowerCase()) && k !== '旅悦').length
    const focused = (groups[entry.id] ?? []).filter(k => q.includes(k)).length
    return { entry, score: direct + focused * 3 }
  }).sort((a, b) => b.score - a.score)
  if (!ranked[0] || ranked[0].score === 0) {
    if (/旅悦|管培/.test(q) && /介绍|经历|工作|概况/.test(q)) return { reply: lvyueKnowledge[0].answer, sources: [lvyueKnowledge[0].source] }
    return { reply: '现有记录没有足够信息回答这个问题。可以问我房源优化、渠道活动、节假日定价、转化诊断或日报周报。', sources: [] }
  }
  const entry = ranked[0].entry
  return { reply: entry.answer, sources: [entry.source] }
}

export function lvyueApi(): Plugin {
  const middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0] === '/api/lvyue/entries' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(lvyueKnowledge))
      return
    }
    if (req.url?.split('?')[0] !== '/api/lvyue/ask') return next()
    const send = (status: number, data: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(data))
    }
    if (req.method !== 'POST') return send(405, { error: '请使用 POST' })
    let body = ''
    req.on('data', (chunk: Buffer) => {
      body += chunk.toString()
      if (body.length > 4096) { send(413, { error: '问题过长' }); req.destroy() }
    })
    req.on('end', () => {
      try {
        const message: unknown = JSON.parse(body).message
        if (typeof message !== 'string' || !message.trim() || message.length > 500) return send(400, { error: '请输入 500 字以内的问题' })
        send(200, answerLvyue(message))
      } catch { send(400, { error: '请求格式不正确' }) }
    })
  }
  return {
    name: 'lvyue-knowledge',
    configureServer(server) { server.middlewares.use(middleware) },
    configurePreviewServer(server) { server.middlewares.use(middleware) },
  }
}
