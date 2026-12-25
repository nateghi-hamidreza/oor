import {
  pipeline,
  type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers'

let whisper: AutomaticSpeechRecognitionPipeline | null = null

export async function transcribe(samples: Float32Array): Promise<string> {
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
