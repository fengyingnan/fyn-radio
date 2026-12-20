import { copyFile, mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const output = resolve(process.argv[2] || 'dist')
const routes = [
  'records', 'about',
  'project/mafengwo', 'project/lvyue', 'project/christmas-game',
  'project/kpop-graph', 'project/xiaohongshu', 'project/commerce',
]

await copyFile(join(output, 'index.html'), join(output, '404.html'))
for (const route of routes) {
  const directory = join(output, route)
  await mkdir(directory, { recursive: true })
  await copyFile(join(output, 'index.html'), join(directory, 'index.html'))
}
