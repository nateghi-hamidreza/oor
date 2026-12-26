import { expect, test } from 'vitest'
import { toSentences } from './sentences'

test('glues a sentence together and keeps its first start time', () => {
  const sentences = toSentences([
    { start: 21, text: 'Peter will fix it' },
    { start: 25, text: 'before Wednesday.' },
  ])

  expect(sentences).toEqual([
    { start: 21, text: 'Peter will fix it before Wednesday.' },
  ])
})

test('splits a segment that holds several sentences', () => {
  const sentences = toSentences([{ start: 4, text: 'Really? Yes! Good.' }])

  expect(sentences.map(({ text }) => text)).toEqual(['Really?', 'Yes!', 'Good.'])
})

test('does not split a number like 3.5', () => {
  const sentences = toSentences([{ start: 0, text: 'It costs 3.5 euros.' }])

  expect(sentences).toHaveLength(1)
})

test('leaves the transcript itself unchanged', () => {
  const transcript = [
    { start: 0, text: 'We will' },
    { start: 2, text: 'see.' },
  ]
  toSentences(transcript)

  expect(transcript[0].text).toBe('We will')
})
