import type { Note } from '../types'
import audioUrl from './meeting.m4a'
import result from './result.json'

// A made-up meeting with computer voices. Oor itself made the result.
export const SAMPLE_AUDIO = { url: audioUrl, title: 'Sample meeting' }

// Always the same id, so trying the sample twice doesn't give two notes.
export function createSampleNote(): Note {
  return {
    id: 'sample',
    title: SAMPLE_AUDIO.title,
    createdAt: Date.now(),
    ...result,
  }
}
