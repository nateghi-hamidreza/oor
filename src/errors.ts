import type { Stage } from './types'

export const STAGE_ERRORS: Record<Stage, string> = {
  'loading-speech':
    "The speech model couldn't be loaded. Check your internet connection and try again.",
  transcribing:
    'Something went wrong while transcribing. Try again, or use a shorter recording.',
  'loading-language':
    "The language model couldn't be loaded. Check your internet connection and try again.",
  'reading-parts':
    'Something went wrong while reading the meeting. Close other heavy tabs and try again.',
  summarizing:
    'Something went wrong while writing the summary. Close other heavy tabs and try again.',
}

export const UNREADABLE_FILE =
  "Oor can't read this file. Try an MP3, M4A or WAV recording."

export const NO_SAMPLE_AUDIO =
  "The sample recording couldn't be loaded, but you can still read the result."

export const NO_LANGUAGE_MODEL =
  "This browser or device can't run the language model, so there's no summary. Everything else works. For summaries, try a recent Chrome or Edge on a computer."

export const NOT_SAVED =
  "This result couldn't be saved, so it's gone when you leave this page. The storage may be full: delete an old note and do this step again, or copy the text."
