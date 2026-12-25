import type { WhisperReply } from './whisper.worker'

const worker = new Worker(new URL('./whisper.worker.ts', import.meta.url), {
  type: 'module',
})

// Handles one recording at a time: the page disables its button while we work.
export function transcribe(samples: Float32Array): Promise<string> {
  return new Promise((resolve, reject) => {
    worker.onmessage = (event: MessageEvent<WhisperReply>) => {
      const reply = event.data
      if ('error' in reply) reject(new Error(reply.error))
      else resolve(reply.text)
    }
    worker.onerror = (event) => reject(new Error(event.message))

    worker.postMessage(samples)
  })
}
