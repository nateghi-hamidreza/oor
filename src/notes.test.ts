// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { deleteNote, loadNotes, saveNote } from './notes'
import type { Note } from './types'

function createNote(id: string, createdAt: number): Note {
  return { id, title: `${id}.m4a`, createdAt, transcript: [], summary: '' }
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

test('gives back a saved note exactly as it was', () => {
  const note = {
    ...createNote('a', 1),
    transcript: [{ start: 1.5, text: 'Hello.' }],
    summary: '- A summary',
  }
  saveNote(note)

  expect(loadNotes()).toEqual([note])
})

test('puts the newest note first', () => {
  saveNote(createNote('old', 1))
  saveNote(createNote('new', 3))
  saveNote(createNote('middle', 2))

  expect(loadNotes().map(({ id }) => id)).toEqual(['new', 'middle', 'old'])
})

test('replaces a note with the same id', () => {
  saveNote(createNote('a', 1))
  saveNote({ ...createNote('a', 1), summary: 'New' })

  expect(loadNotes()).toHaveLength(1)
  expect(loadNotes()[0].summary).toBe('New')
})

test('deletes only the chosen note', () => {
  saveNote(createNote('a', 1))
  saveNote(createNote('b', 2))
  deleteNote('a')

  expect(loadNotes().map(({ id }) => id)).toEqual(['b'])
})

test('ignores what other sites saved on the same address', () => {
  localStorage.setItem('theme', 'dark')
  saveNote(createNote('a', 1))

  expect(loadNotes().map(({ id }) => id)).toEqual(['a'])
})

test('gives an empty list when the storage is blocked', () => {
  vi.spyOn(console, 'error').mockImplementationOnce(() => {})
  vi.stubGlobal('localStorage', undefined)

  expect(loadNotes()).toEqual([])
})
