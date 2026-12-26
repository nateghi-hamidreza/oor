import type { Progress, Segment } from './types'
import type { WhisperReply } from './whisper.worker'

let worker: Worker | null = null

function startWorker(): Worker {
  return new Worker(new URL('./whisper.worker.ts', import.meta.url), {
    type: 'module',
  })
}

// Handles one recording at a time: the page disables its buttons while we work.
export function transcribe(
  samples: Float32Array,
  onProgress: (progress: Progress) => void,
): Promise<Segment[]> {
  return new Promise((resolve, reject) => {
    // After an error the model may be broken, so the next try gets a new worker.
    function fail(message: string) {
      worker?.terminate()
      worker = null
      reject(new Error(message))
    }

    worker ??= startWorker()
    worker.onmessage = (event: MessageEvent<WhisperReply>) => {
      const reply = event.data
      if ('progress' in reply) onProgress(reply.progress)
      else if ('error' in reply) fail(reply.error)
      else resolve(reply.segments)
    }
    worker.onerror = (event) => fail(event.message)

    worker.postMessage(samples)
  })
}
