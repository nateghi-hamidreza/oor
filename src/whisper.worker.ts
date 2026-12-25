import {
  pipeline,
  type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers'

export type WhisperReply = { text: string } | { error: string }

let whisper: AutomaticSpeechRecognitionPipeline | null = null

self.onmessage = async (event: MessageEvent<Float32Array>) => {
  let reply: WhisperReply
  try {
    reply = { text: await transcribe(event.data) }
  } catch (error) {
    reply = { error: String(error) }
  }
  self.postMessage(reply)
}

async function transcribe(samples: Float32Array): Promise<string> {
  whisper ??= await pipeline(
    'automatic-speech-recognition',
    'onnx-community/whisper-base',
    { device: 'wasm', dtype: 'q8' },
  )

  const result = await whisper(samples, {
    language: 'en',
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
  })

  return result.text.trim()
}
