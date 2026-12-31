import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.server' })
const target = `http://localhost:${process.env.SERVER_PORT || 3000}`

export default defineConfig({
  plugins: [vue()],
  server: { port: 3001, proxy: { '/api': target, '/media': target } },
})
