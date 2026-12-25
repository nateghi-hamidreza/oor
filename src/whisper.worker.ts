import {
  pipeline,
  WhisperTextStreamer,
  type AutomaticSpeechRecognitionPipeline,
  type WhisperTokenizer,
} from '@huggingface/transformers'
import { SAMPLE_RATE } from './audio'

export type Progress = {
  stage: 'loading' | 'transcribing'
  fraction: number // from 0 to 1
}

export type Segment = {
  start: number // in seconds
  text: string
}

export type WhisperReply =
  | { progress: Progress }
  | { segments: Segment[] }
  | { error: string }

const CHUNK_SECONDS = 30
const OVERLAP_SECONDS = 5

let whisper: AutomaticSpeechRecognitionPipeline | null = null
let finishedChunks = 0

self.onmessage = async (event: MessageEvent<Float32Array>) => {
  try {
    reply({ segments: await transcribe(event.data) })
  } catch (error) {
    reply({ error: String(error) })
  }
}

function reply(message: WhisperReply) {
  self.postMessage(message)
}

async function transcribe(samples: Float32Array): Promise<Segment[]> {
  whisper ??= await loadWhisper()
  finishedChunks = 0

  reply({ progress: { stage: 'transcribing', fraction: 0 } })
  const result = await whisper(samples, {
    language: 'en',
    chunk_length_s: CHUNK_SECONDS,
    stride_length_s: OVERLAP_SECONDS,
    return_timestamps: true,
    streamer: createProgressStreamer(whisper, samples.length / SAMPLE_RATE),
  })

  return (result.chunks ?? [])
    .map(({ timestamp, text }) => ({ start: timestamp[0], text: text.trim() }))
    .filter((segment) => segment.text !== '')
}

async function loadWhisper() {
  const loaded = await pipeline(
    'automatic-speech-recognition',
    'onnx-community/whisper-base',
    {
      device: 'wasm',
      dtype: 'q8',
      progress_callback: (info) => {
        if (info.status !== 'progress_total') return
        reply({ progress: { stage: 'loading', fraction: info.progress / 100 } })
      },
    },
  )

  // The library doesn't tell us when a chunk is finished, but it calls
  // `generate` once per chunk. So we wrap that function and count.
  const generate = loaded.model.generate.bind(loaded.model)
  loaded.model.generate = async (options) => {
    const output = await generate(options)
    finishedChunks++
    return output
  }

  return loaded
}

function createProgressStreamer(
  whisper: AutomaticSpeechRecognitionPipeline,
  duration: number,
) {
  let furthest = 0

  function report(secondsInChunk: number) {
    const chunkStart = finishedChunks * (CHUNK_SECONDS - 2 * OVERLAP_SECONDS)
    // Chunks overlap, so a new chunk starts a bit before the last one ended.
    furthest = Math.max(furthest, chunkStart + secondsInChunk)
    const fraction = Math.min(furthest / duration, 1)
    reply({ progress: { stage: 'transcribing', fraction } })
  }

  return new WhisperTextStreamer(whisper.tokenizer as WhisperTokenizer, {
    on_chunk_start: report,
    on_chunk_end: report,
  })
}
