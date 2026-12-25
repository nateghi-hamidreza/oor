import type { Segment } from './types'

// Whisper often cuts in the middle of a sentence, so we glue the pieces together.
// Each sentence gets the start time of the segment it begins in.
export function toSentences(transcript: Segment[]): Segment[] {
  const sentences: Segment[] = []
  let isOpen = false

  for (const { start, text } of transcript) {
    for (const piece of text.trim().split(/(?<=[.?!])\s+/)) {
      if (isOpen) sentences[sentences.length - 1].text += ` ${piece}`
      else sentences.push({ start, text: piece })
      isOpen = !/[.?!]$/.test(piece)
    }
  }

  return sentences
}
