import type { Plugin } from 'vite'
import { answerPlatform, platformLibraries, type Platform } from '../src/lib/platformKnowledge.ts'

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
  if (action === 'entries' && req.method === 'GET') return send(200, platformLibraries[platform as Platform])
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
      send(200, answerPlatform(platform as Platform, message))
    } catch { send(400, { error: '请求格式不正确' }) }
  })
}
