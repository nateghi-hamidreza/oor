import {
  pipeline,
  TextStreamer,
  type TextGenerationPipeline,
} from '@huggingface/transformers'
import { countWords, splitEvenly } from './split'
import type { Progress } from './types'

export type SummaryReply =
  | { progress: Progress }
  | { textSoFar: string }
  | { done: true }
  | { error: string }

// About 7 minutes of talking. Much more at once can crash the graphics chip.
const MAX_WORDS = 1000

let model: TextGenerationPipeline | null = null

self.onmessage = async (event: MessageEvent<string[]>) => {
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

async function summarize(transcript: string[]) {
  model ??= await loadModel()

  let lines = transcript
  let createPrompt = createMeetingPrompt
  while (countWords(lines.join(' ')) > MAX_WORDS) {
    lines = await summarizeParts(model, lines)
    createPrompt = createNotesPrompt
  }

  reply({ progress: { stage: 'summarizing' } })
  let textSoFar = ''
  await write(model, createPrompt(lines.join('\n')), (piece) => {
    textSoFar += piece
    reply({ textSoFar })
  })
}

async function summarizeParts(
  model: TextGenerationPipeline,
  lines: string[],
): Promise<string[]> {
  const parts = splitEvenly(lines, MAX_WORDS)
  const notes: string[] = []

  for (const [index, part] of parts.entries()) {
    reply({
      progress: { stage: 'reading-parts', fraction: index / parts.length },
    })
    const note = await write(model, createPartPrompt(part))
    notes.push(...note.split('\n'))
  }

  return notes
}

async function write(
  model: TextGenerationPipeline,
  prompt: string,
  onPiece: (piece: string) => void = () => {},
): Promise<string> {
  let text = ''
  const streamer = new TextStreamer(model.tokenizer, {
    skip_prompt: true,
    callback_function: (piece) => {
      text += piece
      onPiece(piece)
    },
  })

  await model([{ role: 'user', content: prompt }], {
    max_new_tokens: 300,
    do_sample: false,
    tokenizer_encode_kwargs: { enable_thinking: false },
    streamer,
  })

  return text
}

function createMeetingPrompt(transcript: string): string {
  return `${transcript}

What was this meeting about, and what was decided? Answer with at most 6 short bullet points. Use only facts from the text. Keep the names and dates that are mentioned.`
}

function createPartPrompt(part: string): string {
  return `Summarize this part of a meeting in at most 3 short bullet points. Use only facts from the text.

${part}`
}

function createNotesPrompt(notes: string): string {
  return `Notes from a meeting:

${notes}

What was this meeting about, and what was decided? Answer with at most 6 short bullet points. Use only facts from the notes.`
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
