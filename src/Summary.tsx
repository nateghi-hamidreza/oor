type Props = { text: string }

function Summary({ text }: Props) {
  return (
    <section>
      <h2>Summary</h2>
      <ul>
        {readPoints(text).map((point, index) => (
          <li key={index}>{point}</li>
        ))}
      </ul>
    </section>
  )
}

// The model writes "- **Budget**: ..." and we only want "Budget: ...".
function readPoints(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/^\s*[-*]\s+/, '').replaceAll('*', '').trim())
    .filter((point) => point !== '' && point !== '-')
}

export default Summary
