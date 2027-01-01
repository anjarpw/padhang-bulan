// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { writeFileSync } from 'node:fs'
import { loadMaps, regionOf, SPECS } from './regions'
test('ascii', async () => {
  await loadMaps(async (p) => new Uint8Array(await readFile(`public/${p}`)))
  const r = regionOf('desa')
  const solid = new Map<string, string>()
  for (const o of r.objects) for (const t of o.solid ?? [{ x: o.x, z: o.z, w: o.w, d: o.d }]) for (let i = 0; i < (t.w ?? 1); i++) for (let j = 0; j < (t.d ?? 1); j++) solid.set(`${t.x + i},${t.z + j}`, o.kind === 'house' ? (o.id.includes('kopdes') ? 'K' : 'H') : o.kind === 'fence' ? 'f' : o.kind === 'tree' ? 't' : 'o')
  const exits = SPECS.desa.exits.filter((e) => e.to.includes('kopdes'))
  const lines: string[] = []
  for (let z = 66; z <= 104; z++) {
    let s = String(z).padStart(3) + ' '
    for (let x = -4; x <= 50; x++) {
      const k = `${x},${z}`
      const ex = SPECS.desa.exits.find((e) => x >= e.area.x && x < e.area.x + e.area.w && z >= e.area.z && z < e.area.z + e.area.d)
      s += ex ? 'E' : solid.get(k) ?? (r.canStep({ x, z: z - 1 }, { x, z }) || r.canStep({ x: x - 1, z }, { x, z }) ? '.' : '#')
    }
    lines.push(s)
  }
  writeFileSync('C:/Users/anjar/AppData/Local/Temp/claude/c--Users-anjar-works-projects-padhang-bulan/c848cdfb-176d-43a9-9164-81a09a4bafe2/scratchpad/ascii.txt', JSON.stringify(exits) + '\n   x from -4\n' + lines.join('\n'))
}, 120000)
