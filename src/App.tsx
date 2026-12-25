import { useRef, useState, type ChangeEvent } from 'react'
import { readSamples, SAMPLE_RATE } from './audio'
import { transcribe } from './transcribe'

function App() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [samples, setSamples] = useState<Float32Array | null>(null)
  const [transcript, setTranscript] = useState<string | null>(null)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const latestFile = useRef<File | null>(null)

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

    setIsTranscribing(true)
    try {
      setTranscript(await transcribe(samples))
    } finally {
      setIsTranscribing(false)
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
            {isTranscribing ? 'Transcribing…' : 'Transcribe'}
          </button>
        </>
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
