import { useRef, useState, type ChangeEvent } from 'react'
import { findActionItems } from './actions'
import { readSamples } from './audio'
import NoteList from './NoteList'
import { deleteNote, loadNotes, newestFirst, saveNote } from './notes'
import SegmentList from './SegmentList'
import { summarize } from './summarize'
import Summary from './Summary'
import { transcribe } from './transcribe'
import type { Note, Progress } from './types'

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
  const [notes, setNotes] = useState(loadNotes)
  const [openId, setOpenId] = useState<string | null>(null)
  const [liveSummary, setLiveSummary] = useState('')
  const [progress, setProgress] = useState<Progress | null>(null)
  const player = useRef<HTMLAudioElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const latestFile = useRef<File | null>(null)

  const isBusy = progress !== null
  const openNote = notes.find((note) => note.id === openId)
  const transcript = openNote?.transcript
  const summary = liveSummary || openNote?.summary
  const actionItems = findActionItems(transcript ?? [])

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    clearAudio()
    setAudioUrl(URL.createObjectURL(file))
    setOpenId(null)
    latestFile.current = file

    const newSamples = await readSamples(file)
    if (latestFile.current === file) setSamples(newSamples)
  }

  async function handleTranscribe() {
    const file = latestFile.current
    if (!samples || !file) return

    setProgress({ stage: 'loading-speech', fraction: 0 })
    try {
      const note = {
        id: openId ?? crypto.randomUUID(),
        title: file.name,
        createdAt: Date.now(),
        transcript: await transcribe(samples, setProgress),
        summary: '',
      }
      keepNote(note)
    } finally {
      setProgress(null)
    }
  }

  async function handleSummarize() {
    if (!openNote) return

    setProgress({ stage: 'loading-language', fraction: 0 })
    try {
      const lines = openNote.transcript.map((segment) => segment.text)
      let newSummary = ''
      await summarize(lines, setProgress, (textSoFar) => {
        newSummary = textSoFar
        setLiveSummary(textSoFar)
      })
      keepNote({ ...openNote, summary: newSummary })
    } finally {
      setLiveSummary('')
      setProgress(null)
    }
  }

  // Shows the note before saving it, so it's still on the page if saving fails.
  function keepNote(note: Note) {
    const otherNotes = notes.filter(({ id }) => id !== note.id)
    setNotes([note, ...otherNotes].sort(newestFirst))
    setOpenId(note.id)
    saveNote(note)
  }

  function handleOpen(note: Note) {
    if (note.id === openId) return

    clearAudio()
    if (fileInput.current) fileInput.current.value = ''
    setOpenId(note.id)
  }

  function handleDelete(note: Note) {
    if (!confirm(`Delete "${note.title}"? You can't undo this.`)) return

    deleteNote(note.id)
    setNotes(notes.filter(({ id }) => id !== note.id))
  }

  // A saved note has no audio, so the old recording has to go.
  function clearAudio() {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(null)
    setSamples(null)
    latestFile.current = null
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
        ref={fileInput}
        id="audio-file"
        type="file"
        accept="audio/*"
        disabled={isBusy}
        onChange={handleFileChange}
      />

      {audioUrl && <audio ref={player} controls src={audioUrl} />}

      {(samples || transcript) && (
        <div className="actions">
          {samples && (
            <button onClick={handleTranscribe} disabled={isBusy}>
              Transcribe
            </button>
          )}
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

      {notes.length > 0 && (
        <NoteList
          notes={notes}
          isOpen={!openNote}
          isDisabled={isBusy}
          onOpen={handleOpen}
          onDelete={handleDelete}
        />
      )}

      {openNote && <h2>{openNote.title}</h2>}

      {summary && <Summary text={summary} />}

      {transcript && transcript.length > 0 && (
        <section>
          <h2>Possible action items</h2>
          {actionItems.length === 0 && <p>No action items found.</p>}
          <SegmentList
            segments={actionItems}
            onPlayFrom={audioUrl ? playFrom : undefined}
          />
        </section>
      )}

      {transcript && (
        <section>
          <h2>Transcript</h2>
          {transcript.length === 0 && <p>No speech found.</p>}
          <SegmentList
            segments={transcript}
            onPlayFrom={audioUrl ? playFrom : undefined}
          />
        </section>
      )}
    </main>
  )
}

export default App
