import type { LanguageReply } from './language.worker'

const worker = new Worker(new URL('./language.worker.ts', import.meta.url), {
  type: 'module',
})

// Handles one question at a time: the page disables its button while we work.
export function ask(
  question: string,
  onLoading: (fraction: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    worker.onmessage = (event: MessageEvent<LanguageReply>) => {
      const reply = event.data
      if ('loading' in reply) onLoading(reply.loading)
      else if ('error' in reply) reject(new Error(reply.error))
      else resolve(reply.answer)
    }
    worker.onerror = (event) => reject(new Error(event.message))

    worker.postMessage(question)
  })
}
