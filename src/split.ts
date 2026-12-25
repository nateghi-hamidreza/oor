export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => word !== '').length
}

// Makes parts of about the same size, so there is never a tiny part at the end.
export function splitEvenly(lines: string[], maxWords: number): string[] {
  const totalWords = countWords(lines.join(' '))
  const partCount = Math.ceil(totalWords / maxWords)
  const parts: string[][] = Array.from({ length: partCount }, () => [])

  let wordsBefore = 0
  for (const line of lines) {
    const index = Math.floor((wordsBefore / totalWords) * partCount)
    parts[Math.min(index, partCount - 1)].push(line)
    wordsBefore += countWords(line)
  }

  return parts.filter((part) => part.length > 0).map((part) => part.join('\n'))
}
