import type { Note } from './types'

type Props = {
  notes: Note[]
  isOpen: boolean
  isDisabled: boolean
  onOpen: (note: Note) => void
  onDelete: (note: Note) => void
}

function NoteList({ notes, isOpen, isDisabled, onOpen, onDelete }: Props) {
  return (
    <details open={isOpen}>
      <summary>Saved notes ({notes.length})</summary>
      <ul className="notes">
        {notes.map((note) => (
          <li key={note.id}>
            <button onClick={() => onOpen(note)} disabled={isDisabled}>
              {note.title}
            </button>
            <span>{new Date(note.createdAt).toLocaleString()}</span>
            <button
              aria-label={`Delete ${note.title}`}
              onClick={() => onDelete(note)}
              disabled={isDisabled}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}

export default NoteList
