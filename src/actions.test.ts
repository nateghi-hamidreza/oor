import { expect, test } from 'vitest'
import { findActionItems } from './actions'
import result from './sample/result.json'

function isActionItem(text: string): boolean {
  return findActionItems([{ start: 0, text }]).length > 0
}

test.each([
  'Anna will send the budget on Friday.',
  "I'll call him tonight.",
  'I’ll call him tonight.', // with a curly apostrophe
  'Could you book a room, Sam?',
  'We need to order more coffee.',
  'Please tell David if you want to join.',
  "Don't forget to invite the design team.",
])('finds the task in "%s"', (text) => {
  expect(isActionItem(text)).toBe(true)
})

test.each([
  'It will cost ten euros.',
  'I sent the invoice last week.',
  "You don't need to call them.",
  'Can you hear me?',
  'The next meeting is on Tuesday.',
])('finds no task in "%s"', (text) => {
  expect(isActionItem(text)).toBe(false)
})

test('finds a task that is cut in two by the transcript', () => {
  const items = findActionItems([
    { start: 36, text: 'She will' },
    { start: 42, text: 'plan those talks next week.' },
  ])

  expect(items).toEqual([
    { start: 36, text: 'She will plan those talks next week.' },
  ])
})

test('finds the six tasks of the sample meeting', () => {
  const items = findActionItems(result.transcript)

  expect(items.map(({ text }) => text)).toEqual([
    'Sam, can you ask Lucas to help at the second table?',
    "Sure, I'll call him tonight.",
    "I'll print 50 posters before Friday.",
    'We need to order more coffee this time.',
    "I'll order the coffee and the cake on Monday.",
    'Please ask her this week, Priya.',
  ])
})
