import type { CSSProperties } from 'react'
import Avatar from './Avatar'

export type Participant = {
  id: string
  avatarId?: string
  pose?: 'laptop' | 'phone'
  avatarState?: 'studying' | 'doomscrolling' | 'break'
  showThoughtBubble?: boolean
  spriteSrc?: string
  frames?: string[]
  frameDurationMs?: number
  label?: string
}

type StudyTableProps = {
  participants: Participant[]
  tableSrc?: string
}

export default function StudyTable({
  participants,
  tableSrc = './assets/furniture/study_table.png',
}: StudyTableProps) {
  const fallbackSprite = './assets/sprites/avatar/laptop/idle_1.png'
  const maxSquishCount: number = 4
  const baseGap = 24
  const minGap = 8
  const normalizedCount = Math.min(Math.max(participants.length, 1), maxSquishCount)
  const squishT =
    maxSquishCount === 1 ? 0 : (normalizedCount - 1) / (maxSquishCount - 1)
  const avatarGap = Math.round(baseGap - (baseGap - minGap) * squishT)
  const avatarStyle: CSSProperties = {
    gap: `${avatarGap}px`,
  }

  return (
    <div className="study-scene">
      <div className="study-avatars" aria-label="Study buddies" style={avatarStyle}>
        {participants.map((participant) => (
          <Avatar
            key={participant.id}
            avatarId={participant.avatarId}
            pose={participant.pose}
            avatarState={participant.avatarState}
            showThoughtBubble={participant.showThoughtBubble}
            spriteSrc={participant.spriteSrc ?? fallbackSprite}
            frames={participant.frames}
            frameDurationMs={participant.frameDurationMs}
            label={participant.label}
          />
        ))}
      </div>
      {participants.length > 0 ? (
        <img className="study-table" src={tableSrc} alt="Study table" />
      ) : null}
    </div>
  )
}
