import { useState, type ChangeEvent } from 'react'

function App() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(URL.createObjectURL(file))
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
    </main>
  )
}

export default App
