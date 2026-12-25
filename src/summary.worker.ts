import {
  pipeline,
  TextStreamer,
  type TextGenerationPipeline,
} from '@huggingface/transformers'
import type { Progress } from './types'

export type SummaryReply =
  | { progress: Progress }
  | { textSoFar: string }
  | { done: true }
  | { error: string }

let model: TextGenerationPipeline | null = null

self.onmessage = async (event: MessageEvent<string>) => {
  try {
    await summarize(event.data)
    reply({ done: true })
  } catch (error) {
    reply({ error: String(error) })
  }
}

function reply(message: SummaryReply) {
  self.postMessage(message)
}

async function summarize(transcript: string) {
  model ??= await loadModel()
  reply({ progress: { stage: 'summarizing' } })

  let textSoFar = ''
  const streamer = new TextStreamer(model.tokenizer, {
    skip_prompt: true,
    callback_function: (piece) => {
      textSoFar += piece
      reply({ textSoFar })
    },
  })

  await model([{ role: 'user', content: createPrompt(transcript) }], {
    max_new_tokens: 400,
    do_sample: false,
    tokenizer_encode_kwargs: { enable_thinking: false },
    streamer,
  })
}

function createPrompt(transcript: string): string {
  return `Summarize this meeting in short bullet points, at most 6. Use only facts from the text. Include names and dates.

${transcript}`
}

function loadModel() {
  return pipeline('text-generation', 'onnx-community/Qwen3-0.6B-ONNX-OPT', {
    device: 'webgpu',
    dtype: 'q4f16',
    progress_callback: (info) => {
      if (info.status !== 'progress_total') return
      const fraction = info.progress / 100
      reply({ progress: { stage: 'loading-language', fraction } })
    },
  })
}
