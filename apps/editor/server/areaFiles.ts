/** What the server sends for one area. Files travel as base64. */
export type AreaFiles = { zoning: string; path: string | null; vector: unknown; terrain: string | null; elevation: string | null; heights: string | null; size: unknown; zones: unknown }
