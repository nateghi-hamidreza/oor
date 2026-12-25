import { useState, type FormEvent } from 'react'
import { ask } from './ask'

function AskModel() {
  const [question, setQuestion] = useState('What is a meeting?')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState<number | null>(null)
  const isBusy = loading !== null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    setAnswer('')
    setLoading(0)
    try {
      setAnswer(await ask(question, setLoading))
    } finally {
      setLoading(null)
    }
  }

  return (
    <section>
      <h2>Test the language model</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="question">Question</label>
        <input
          id="question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <button disabled={isBusy || question.trim() === ''}>Ask</button>
      </form>

      {isBusy && (
        <label>
          {loading < 1
            ? `Loading the language model: ${Math.floor(loading * 100)}%`
            : 'Thinking…'}
          <progress value={loading < 1 ? loading : undefined} />
        </label>
      )}

      <p>{answer}</p>
    </section>
  )
}

export default AskModel
