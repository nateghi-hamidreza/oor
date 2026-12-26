import { expect, test } from 'vitest'
import { countWords, splitEvenly } from './split'

const tenWords = 'one two three four five six seven eight nine ten'

test('counts words, whatever the spaces look like', () => {
  expect(countWords('  Hello   there\neveryone ')).toBe(3)
  expect(countWords('')).toBe(0)
})

test('keeps a short text in one part', () => {
  expect(splitEvenly(['Hello.', 'Bye.'], 100)).toEqual(['Hello.\nBye.'])
})

test('makes even parts instead of a tiny last one', () => {
  const lines = Array(21).fill(tenWords)
  const sizes = splitEvenly(lines, 100).map(countWords)

  expect(sizes).toEqual([70, 70, 70])
})

test('keeps every line, in the same order', () => {
  const lines = Array.from({ length: 50 }, (_, i) => `line ${i}`)

  expect(splitEvenly(lines, 30).join('\n')).toBe(lines.join('\n'))
})

test('gives no parts for an empty transcript', () => {
  expect(splitEvenly([], 100)).toEqual([])
})
