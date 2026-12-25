import { useRef, useState, type ChangeEvent } from 'react'
import { readSamples, SAMPLE_RATE } from './audio'

function App() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [samples, setSamples] = useState<Float32Array | null>(null)
  const latestFile = useRef<File | null>(null)

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(URL.createObjectURL(file))
    setSamples(null)
    latestFile.current = file

    const newSamples = await readSamples(file)
    if (latestFile.current === file) setSamples(newSamples)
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
        onChange={handleFileChange}
      />

      {audioUrl && <audio controls src={audioUrl} />}

      {samples && (
        <p>
          {(samples.length / SAMPLE_RATE).toFixed(1)} seconds of audio ={' '}
          {samples.length.toLocaleString('en')} numbers
        </p>
      )}
    </main>
  )
}

export default App
