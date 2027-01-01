// Draws the bevels of the village map into the contour layer of public/maps/desa/map.svg: the kerb and slope of
// its plots, and the high edge and random hills of the forest and rock around it. Nothing else in the map changes.
// Run it again after repainting the village: npm run make:bevel. It replaces the bevels already there, edits made
// by hand included.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({ root, configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
const { readSvg, writeSvg } = await server.ssrLoadModule('@padhang/terrain/svgMap')
const { makeBevels } = await server.ssrLoadModule('@padhang/terrain/bevel')
await server.close()

const file = new URL('../public/maps/desa/map.svg', import.meta.url)
const { map, own } = readSvg(readFileSync(file, 'utf8'))
const bevels = makeBevels(map)
writeFileSync(file, writeSvg({ ...map, contours: { ...map.contours, bevels } }, own))
for (const { name, height, strict, region } of bevels) console.log(`${name} ${height}${strict ? ' strict' : ''}: ${region.length} rings`)
