/** What the server sends for one area. Files travel as base64. */
export type AreaFiles = { zoning: string; path: string | null; settings: unknown }
