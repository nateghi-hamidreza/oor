export type Segment = {
  start: number // in seconds
  text: string
}

export type Progress = {
  stage:
    | 'loading-speech'
    | 'transcribing'
    | 'loading-language'
    | 'reading-parts'
    | 'summarizing'
  fraction?: number // from 0 to 1, left out when we can't know it
}
