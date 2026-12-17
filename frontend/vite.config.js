import { cwd } from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), '')
  const proxy = { '/api': env.SCHEDULER_BACKEND_URL || 'http://127.0.0.1:8080' }
  return { plugins: [react()], server: { proxy }, preview: { proxy } }
})
