import { pipeline, type TextGenerationPipeline } from '@huggingface/transformers'

export type LanguageReply =
  | { loading: number } // from 0 to 1
  | { answer: string }
  | { error: string }

let model: TextGenerationPipeline | null = null

self.onmessage = async (event: MessageEvent<string>) => {
  try {
    reply({ answer: await answer(event.data) })
  } catch (error) {
    reply({ error: String(error) })
  }
}

function reply(message: LanguageReply) {
  self.postMessage(message)
}

async function answer(question: string): Promise<string> {
  model ??= await loadModel()
  reply({ loading: 1 })

  const messages = [{ role: 'user', content: question }]
  const [result] = await model(messages, {
    max_new_tokens: 300,
    do_sample: false,
    tokenizer_encode_kwargs: { enable_thinking: false },
  })

  // Some models can also reply with images. Ours only writes text.
  const content = result.generated_text.at(-1)?.content
  return typeof content === 'string' ? content.trim() : ''
}

function loadModel() {
  return pipeline('text-generation', 'onnx-community/Qwen3-0.6B-ONNX-OPT', {
    device: 'webgpu',
    dtype: 'q4f16',
    progress_callback: (info) => {
      if (info.status !== 'progress_total') return
      reply({ loading: info.progress / 100 })
    },
  })
}
