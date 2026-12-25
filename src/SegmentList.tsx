import { formatTime } from './time'
import type { Segment } from './types'

type Props = {
  segments: Segment[]
  onPlayFrom?: (seconds: number) => void
}

function SegmentList({ segments, onPlayFrom }: Props) {
  return (
    <ol>
      {segments.map((segment, index) => (
        <li key={index}>
          {onPlayFrom ? (
            <button
              aria-label={`Play from ${formatTime(segment.start)}`}
              onClick={() => onPlayFrom(segment.start)}
            >
              {formatTime(segment.start)}
            </button>
          ) : (
            <span>{formatTime(segment.start)}</span>
          )}
          <span>{segment.text}</span>
        </li>
      ))}
    </ol>
  )
}

export default SegmentList
