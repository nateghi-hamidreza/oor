export type Recording = {
  url: string
  title: string
}

export type Segment = {
  start: number // in seconds
  text: string
}

export type Stage =
  | 'loading-speech'
  | 'transcribing'
  | 'loading-language'
  | 'reading-parts'
  | 'summarizing'

export type Progress = {
  stage: Stage
  fraction?: number // from 0 to 1, left out when we can't know it
}

export type Note = {
  id: string
  title: string
  createdAt: number // in milliseconds, like Date.now()
  transcript: Segment[]
  summary: string // empty until you summarize
}
