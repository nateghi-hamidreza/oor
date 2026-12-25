import { useRef, useState, type ChangeEvent } from 'react'
import { findActionItems } from './actions'
import { readSamples } from './audio'
import SegmentList from './SegmentList'
import { summarize } from './summarize'
import Summary from './Summary'
import { transcribe } from './transcribe'
import type { Progress, Segment } from './types'

const STAGE_LABELS = {
  'loading-speech': 'Loading the speech model',
  transcribing: 'Transcribing',
  'loading-language': 'Loading the language model',
  'reading-parts': 'Reading the meeting in parts',
  summarizing: 'Writing the summary',
}

function App() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [samples, setSamples] = useState<Float32Array | null>(null)
  const [transcript, setTranscript] = useState<Segment[] | null>(null)
  const [summary, setSummary] = useState('')
  const [progress, setProgress] = useState<Progress | null>(null)
  const player = useRef<HTMLAudioElement>(null)
  const latestFile = useRef<File | null>(null)
  const isBusy = progress !== null
  const actionItems = findActionItems(transcript ?? [])

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(URL.createObjectURL(file))
    setSamples(null)
    setTranscript(null)
    setSummary('')
    latestFile.current = file

    const newSamples = await readSamples(file)
    if (latestFile.current === file) setSamples(newSamples)
  }

  async function handleTranscribe() {
    if (!samples) return

    setTranscript(null)
    setSummary('')
    setProgress({ stage: 'loading-speech', fraction: 0 })
    try {
      setTranscript(await transcribe(samples, setProgress))
    } finally {
      setProgress(null)
    }
  }

  async function handleSummarize() {
    if (!transcript) return

    setSummary('')
    setProgress({ stage: 'loading-language', fraction: 0 })
    try {
      const lines = transcript.map((segment) => segment.text)
      await summarize(lines, setProgress, setSummary)
    } finally {
      setProgress(null)
    }
  }

  function playFrom(seconds: number) {
    if (!player.current) return

    player.current.currentTime = seconds
    player.current.play()
  }

  return (
    <main>
      <h1>Oor</h1>
      <p>Meeting notes that stay on your device.</p>

      <label htmlFor="audio-file">Choose an audio file</label>
      <input
        id="audio-file"
        type="file"
        accept="audio/*"
        disabled={isBusy}
        onChange={handleFileChange}
      />

      {audioUrl && <audio ref={player} controls src={audioUrl} />}

      {samples && (
        <div className="actions">
          <button onClick={handleTranscribe} disabled={isBusy}>
            Transcribe
          </button>
          {transcript && transcript.length > 0 && (
            <button onClick={handleSummarize} disabled={isBusy}>
              Summarize
            </button>
          )}
        </div>
      )}

      {progress && (
        <label>
          {STAGE_LABELS[progress.stage]}
          {progress.fraction !== undefined &&
            `: ${Math.floor(progress.fraction * 100)}%`}
          <progress value={progress.fraction} />
        </label>
      )}

      {summary && <Summary text={summary} />}

      {transcript && transcript.length > 0 && (
        <section>
          <h2>Possible action items</h2>
          {actionItems.length === 0 && <p>No action items found.</p>}
          <SegmentList segments={actionItems} onPlayFrom={playFrom} />
        </section>
      )}

      {transcript && (
        <section>
          <h2>Transcript</h2>
          {transcript.length === 0 && <p>No speech found.</p>}
          <SegmentList segments={transcript} onPlayFrom={playFrom} />
        </section>
      )}
    </main>
  )
}

export default App
