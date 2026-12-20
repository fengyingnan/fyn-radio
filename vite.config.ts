import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { platformApi } from './server/platformApi.ts'
import { lvyueApi } from './server/lvyueApi.ts'
import { kpopGraphProxy } from './server/kpopGraph.ts'

export default defineConfig({
  base: process.env.GITHUB_PAGES === '1' ? '/fyn-radio/' : '/',
  plugins: [react(), tailwindcss(), kpopGraphProxy(), lvyueApi(), platformApi()],
})
