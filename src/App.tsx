import { useRef, useState, type ChangeEvent } from 'react'
import { findActionItems } from './actions'
import { readSamples } from './audio'
import {
  NO_LANGUAGE_MODEL,
  NO_SAMPLE_AUDIO,
  NOT_SAVED,
  STAGE_ERRORS,
  UNREADABLE_FILE,
} from './errors'
import NoteList from './NoteList'
import { deleteNote, loadNotes, newestFirst, saveNote } from './notes'
import { createSampleNote, SAMPLE_AUDIO } from './sample'
import SegmentList from './SegmentList'
import { summarize } from './summarize'
import Summary from './Summary'
import { canRunLanguageModel } from './support'
import { transcribe } from './transcribe'
import type { Note, Progress, Recording, Stage } from './types'

const STAGE_LABELS: Record<Stage, string> = {
  'loading-speech': 'Loading the speech model',
  transcribing: 'Transcribing',
  'loading-language': 'Loading the language model',
  'reading-parts': 'Reading the meeting in parts',
  summarizing: 'Writing the summary',
}

function App() {
  const [audio, setAudio] = useState<Recording | null>(null)
  const [samples, setSamples] = useState<Float32Array | null>(null)
  const [notes, setNotes] = useState(loadNotes)
  const [openId, setOpenId] = useState<string | null>(null)
  const [liveSummary, setLiveSummary] = useState('')
  const [progress, setProgress] = useState<Progress | null>(null)
  const [error, setError] = useState('')
  const player = useRef<HTMLAudioElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const latestAudio = useRef<Recording | null>(null)

  const isBusy = progress !== null
  const openNote = notes.find((note) => note.id === openId)
  const transcript = openNote?.transcript
  const summary = liveSummary || openNote?.summary
  const actionItems = findActionItems(transcript ?? [])

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setError('')
    setOpenId(null)
    const url = URL.createObjectURL(file)
    await openAudio({ url, title: file.name }, UNREADABLE_FILE)
  }

  async function handleSample() {
    setError('')
    clearFileInput()
    keepNote(createSampleNote())
    await openAudio(SAMPLE_AUDIO, NO_SAMPLE_AUDIO)
  }

  async function openAudio(newAudio: Recording, errorMessage: string) {
    clearAudio()
    setAudio(newAudio)
    latestAudio.current = newAudio

    try {
      const newSamples = await readSamples(newAudio.url)
      if (latestAudio.current === newAudio) setSamples(newSamples)
    } catch (error) {
      if (latestAudio.current !== newAudio) return
      clearAudio()
      showError(errorMessage, error)
    }
  }

  async function handleTranscribe() {
    if (!samples || !audio) return

    await runModel('loading-speech', async (onProgress) => {
      const transcript = await transcribe(samples, onProgress)
      keepNote({
        id: openId ?? crypto.randomUUID(),
        title: audio.title,
        createdAt: Date.now(),
        transcript,
        summary: '',
      })
    })
  }

  async function handleSummarize() {
    if (!openNote) return

    setProgress({ stage: 'loading-language', fraction: 0 })
    if (!(await canRunLanguageModel())) {
      setProgress(null)
      setError(NO_LANGUAGE_MODEL)
      return
    }

    await runModel('loading-language', async (onProgress) => {
      const lines = openNote.transcript.map((segment) => segment.text)
      let newSummary = ''
      await summarize(lines, onProgress, (textSoFar) => {
        newSummary = textSoFar
        setLiveSummary(textSoFar)
      })
      keepNote({ ...openNote, summary: newSummary })
    })
    setLiveSummary('')
  }

  // Remembers the last stage, so the message can say what went wrong.
  async function runModel(
    firstStage: Stage,
    run: (onProgress: (progress: Progress) => void) => Promise<void>,
  ) {
    let stage = firstStage
    setError('')
    setProgress({ stage, fraction: 0 })
    try {
      await run((progress) => {
        stage = progress.stage
        setProgress(progress)
      })
    } catch (error) {
      showError(STAGE_ERRORS[stage], error)
    } finally {
      setProgress(null)
    }
  }

  // The visitor gets a clear message, and the console keeps the details.
  function showError(message: string, error: unknown) {
    console.error(error)
    setError(message)
  }

  // Shows the note before saving it, so it's still on the page if saving fails.
  function keepNote(note: Note) {
    const otherNotes = notes.filter(({ id }) => id !== note.id)
    setNotes([note, ...otherNotes].sort(newestFirst))
    setOpenId(note.id)
    try {
      saveNote(note)
    } catch (error) {
      showError(NOT_SAVED, error)
    }
  }

  function handleOpen(note: Note) {
    if (note.id === openId) return

    setError('')
    clearAudio()
    clearFileInput()
    setOpenId(note.id)
  }

  function handleDelete(note: Note) {
    if (!confirm(`Delete "${note.title}"? You can't undo this.`)) return

    setNotes(notes.filter(({ id }) => id !== note.id))
    deleteNote(note.id)
  }

  // A saved note has no audio, so the old recording has to go.
  function clearAudio() {
    if (audio) URL.revokeObjectURL(audio.url)
    setAudio(null)
    setSamples(null)
    latestAudio.current = null
  }

  function clearFileInput() {
    if (fileInput.current) fileInput.current.value = ''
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

      <p>
        No recording at hand?{' '}
        <button onClick={handleSample} disabled={isBusy}>
          Try a sample meeting
        </button>
        <br />
        <small>It opens right away, with a result that Oor made earlier.</small>
      </p>

      {audio && <audio ref={player} controls src={audio.url} />}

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

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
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
            onPlayFrom={audio ? playFrom : undefined}
          />
        </section>
      )}

      {transcript && (
        <section>
          <h2>Transcript</h2>
          {transcript.length === 0 && <p>No speech found.</p>}
          <SegmentList
            segments={transcript}
            onPlayFrom={audio ? playFrom : undefined}
          />
        </section>
      )}
    </main>
  )
}

export default App
