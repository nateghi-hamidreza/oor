import { useRef, useState, type ChangeEvent } from 'react'
import { readSamples, SAMPLE_RATE } from './audio'
import { transcribe } from './transcribe'
import type { Progress } from './whisper.worker'

const STAGE_LABELS = {
  loading: 'Loading the speech model',
  transcribing: 'Transcribing',
}

function App() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [samples, setSamples] = useState<Float32Array | null>(null)
  const [transcript, setTranscript] = useState<string | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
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

      {audioUrl && <audio controls src={audioUrl} />}

      {samples && (
        <>
          <p>
            {(samples.length / SAMPLE_RATE).toFixed(1)} seconds of audio ={' '}
            {samples.length.toLocaleString('en')} numbers
          </p>
          <button onClick={handleTranscribe} disabled={isTranscribing}>
            Transcribe
          </button>
        </>
      )}

      {progress && (
        <label>
          {STAGE_LABELS[progress.stage]}: {Math.floor(progress.fraction * 100)}%
          <progress value={progress.fraction} />
        </label>
      )}

      {transcript !== null && (
        <section>
          <h2>Transcript</h2>
          <p>{transcript || 'No speech found.'}</p>
        </section>
      )}
    </main>
  )
}

export default App
