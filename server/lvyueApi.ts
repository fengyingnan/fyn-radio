import type { Plugin } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { lvyueKnowledge } from './lvyueKnowledge.ts'
import { answerPlatform } from '../src/lib/platformKnowledge.ts'

export function answerLvyue(question: string) {
  return answerPlatform('lvyue', question)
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
