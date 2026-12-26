import { expect, test } from 'vitest'
import { formatTime } from './time'

test.each([
  [0, '0:00'],
  [9.8, '0:09'],
  [75, '1:15'],
  [3599, '59:59'],
  [3600, '1:00:00'],
  [3725, '1:02:05'],
])('shows %d seconds as %s', (seconds, expected) => {
  expect(formatTime(seconds)).toBe(expected)
})
