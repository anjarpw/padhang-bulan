/** What the server sends for one area. Files travel as base64. */
export type AreaFiles = { svg: string | null; zoning: string | null; path: string | null; vector: unknown; terrain: string | null; elevation: string | null; heights: string | null; size: unknown; zones: unknown; blocks: { smooth: number; separator: number } | null }
