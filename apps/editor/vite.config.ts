import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { mapsApi } from './server/maps.ts'

/** The editor works on the game's own map files. */
const MAPS = fileURLToPath(new URL('../game/public/maps', import.meta.url))

export default defineConfig({
  plugins: [react(), { name: 'maps-api', configureServer: (server) => void server.middlewares.use(mapsApi(MAPS)) }],
  server: { port: 5180 },
  test: { globals: true, environment: 'node' },
})
