/// <reference types="node" />
import { readFile } from 'node:fs/promises'
import '@testing-library/jest-dom/vitest'
import { loadMaps } from './world/regions'

await loadMaps(async (path) => new Uint8Array(await readFile(`public/${path}`)))
