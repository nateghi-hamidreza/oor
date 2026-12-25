import { toSentences } from './sentences'
import type { Segment } from './types'

// Words that announce a task: "I'll ...", "could you ...", "we need to ..."
const SIGNALS = [
  'will',
  "'ll",
  'going to',
  "(?<!n't )needs? to",
  "(?<!n't )ha(?:ve|s) to",
  'must',
  'should',
  "let's",
  'please',
  '(?:can|could|would|will) (?:you|someone|somebody)',
  "(?:don't forget|remember) to",
]

// Verbs for real work. "Will send" is a task, but "will cost" is not.
const TASK_VERBS = [
  'add|arrange|ask|book|bring|buy|call|cancel|check|clean|contact|create',
  'deliver|discuss|email|finish|fix|follow up|get back to|hire|invite',
  'let (?:you|him|her|us|them) know|look (?:at|into)|mail|make a list|order',
  'organi[sz]e|pay|pick up|plan|prepare|print|review|schedule|send|share|sign',
  'speak to|take care of|talk to|tell|test|update|upload|write',
]

const TASK = new RegExp(
  `(?:\\b|(?='))(?:${SIGNALS.join('|')}) (?:(?:also|just|please|then) )?(?:${TASK_VERBS.join('|')})\\b`,
  'i',
)

export function findActionItems(transcript: Segment[]): Segment[] {
  return toSentences(transcript).filter(({ text }) =>
    TASK.test(text.replaceAll('’', "'")),
  )
}
