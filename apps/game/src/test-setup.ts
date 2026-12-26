/// <reference types="node" />
import { readFile } from 'node:fs/promises'
import '@testing-library/jest-dom/vitest'
import { loadMaps, SPECS } from './world/regions'
import { applySizes } from './world/size'

const read = async (path: string) => new Uint8Array(await readFile(`public/${path}`))
await applySizes(SPECS, read)
await loadMaps(read)
