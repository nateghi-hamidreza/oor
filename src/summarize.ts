import type { SummaryReply } from './summary.worker'
import type { Progress } from './types'

const worker = new Worker(new URL('./summary.worker.ts', import.meta.url), {
  type: 'module',
})

// Handles one transcript at a time: the page disables its buttons while we work.
export function summarize(
  transcript: string[],
  onProgress: (progress: Progress) => void,
  onText: (textSoFar: string) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    worker.onmessage = (event: MessageEvent<SummaryReply>) => {
      const reply = event.data
      if ('progress' in reply) onProgress(reply.progress)
      else if ('textSoFar' in reply) onText(reply.textSoFar)
      else if ('error' in reply) reject(new Error(reply.error))
      else resolve()
    }
    worker.onerror = (event) => reject(new Error(event.message))

    worker.postMessage(transcript)
  })
}
