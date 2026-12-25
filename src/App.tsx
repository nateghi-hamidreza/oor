import { useRef, useState, type ChangeEvent } from 'react'
import AskModel from './AskModel'
import { readSamples } from './audio'
import { formatTime } from './time'
import { transcribe } from './transcribe'
import type { Progress, Segment } from './whisper.worker'

const STAGE_LABELS = {
  loading: 'Loading the speech model',
  transcribing: 'Transcribing',
}

function App() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [samples, setSamples] = useState<Float32Array | null>(null)
  const [transcript, setTranscript] = useState<Segment[] | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const player = useRef<HTMLAudioElement>(null)
  const latestFile = useRef<File | null>(null)
  const isTranscribing = progress !== null

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(URL.createObjectURL(file))
    setSamples(null)
    setTranscript(null)
    latestFile.current = file

    const newSamples = await readSamples(file)
    if (latestFile.current === file) setSamples(newSamples)
  }

  async function handleTranscribe() {
    if (!samples) return

    setProgress({ stage: 'loading', fraction: 0 })
    try {
      setTranscript(await transcribe(samples, setProgress))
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
        disabled={isTranscribing}
        onChange={handleFileChange}
      />

      {audioUrl && <audio ref={player} controls src={audioUrl} />}

      {samples && (
        <button onClick={handleTranscribe} disabled={isTranscribing}>
          Transcribe
        </button>
      )}

      {progress && (
        <label>
          {STAGE_LABELS[progress.stage]}: {Math.floor(progress.fraction * 100)}%
          <progress value={progress.fraction} />
        </label>
      )}

      {transcript && (
        <section>
          <h2>Transcript</h2>
          {transcript.length === 0 && <p>No speech found.</p>}
          <ol>
            {transcript.map((segment, index) => (
              <li key={index}>
                <button
                  aria-label={`Play from ${formatTime(segment.start)}`}
                  onClick={() => playFrom(segment.start)}
                >
                  {formatTime(segment.start)}
                </button>
                <span>{segment.text}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <AskModel />
    </main>
  )
}

export default App
