import type { SummaryReply } from './summary.worker'
import type { Progress } from './types'

let worker: Worker | null = null

function startWorker(): Worker {
  return new Worker(new URL('./summary.worker.ts', import.meta.url), {
    type: 'module',
  })
}

// Handles one transcript at a time: the page disables its buttons while we work.
export function summarize(
  transcript: string[],
  onProgress: (progress: Progress) => void,
  onText: (textSoFar: string) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    // After an error the model may be broken, so the next try gets a new worker.
    function fail(message: string) {
      worker?.terminate()
      worker = null
      reject(new Error(message))
    }

    worker ??= startWorker()
    worker.onmessage = (event: MessageEvent<SummaryReply>) => {
      const reply = event.data
      if ('progress' in reply) onProgress(reply.progress)
      else if ('textSoFar' in reply) onText(reply.textSoFar)
      else if ('error' in reply) fail(reply.error)
      else resolve()
    }
    worker.onerror = (event) => fail(event.message)

    worker.postMessage(transcript)
  })
}
