export type Entry = {
  id: string
  name: string
  category: string
  date: string
  hours: number
  title: string
}
export type Stats = {
  total: number
  merges: number
  daily: Record<string, number>
  members: { id: string; login: string; kind: 'user' | 'bot' | 'unknown'; count: number }[]
}
export type Analysis = {
  id: string
  fixture: boolean
  start: string
  end: string
  historical: boolean
  syncedAt: string
  combined: Stats
  repos: { name: string; branch: string; truncated: boolean; error?: string; stats: Stats }[]
}
export type State = { name: string; history: Analysis[]; entries: Entry[] }
// GET /api/state; POST /api/workspace {name}; POST /api/analyze {urls:string[],start?:string,end?:string,historical?:boolean,fixture?:boolean}
// POST /api/entries Entry minus id; PUT /api/entries/:id same; DELETE /api/entries/:id
// all return State newest first or {error:string}; mutations header X-FairShare: 1
