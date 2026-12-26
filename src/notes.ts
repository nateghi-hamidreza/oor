import type { Note } from './types'

// Other sites on the same address share this storage, so we mark our own keys.
const PREFIX = 'oor-note:'

export function loadNotes(): Note[] {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .map((key): Note => JSON.parse(localStorage.getItem(key)!))
      .sort(newestFirst)
  } catch (error) {
    // Some privacy settings block the storage. The rest of Oor still works.
    console.error(error)
    return []
  }
}

export function newestFirst(a: Note, b: Note): number {
  return b.createdAt - a.createdAt
}

export function saveNote(note: Note) {
  localStorage.setItem(PREFIX + note.id, JSON.stringify(note))
}

export function deleteNote(id: string) {
  localStorage.removeItem(PREFIX + id)
}
