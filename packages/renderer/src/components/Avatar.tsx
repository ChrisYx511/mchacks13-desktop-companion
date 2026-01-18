import { useEffect, useMemo, useState } from 'react'
import ThoughtBubble from './ThoughtBubble'

type AvatarPose = 'laptop' | 'phone'
type AvatarState = 'studying' | 'doomscrolling' | 'break'

const STUDY_LAPTOP_AVATARS = new Set(['strawberrycat'])

type AvatarProps = {
  avatarId?: string
  pose?: AvatarPose
  avatarState?: AvatarState
  showThoughtBubble?: boolean
  spriteSrc?: string
  frames?: string[]
  frameDurationMs?: number
  label?: string
  className?: string
}

const buildFramesFromAvatar = (avatarId: string, pose: AvatarPose) => {
  if (pose === 'phone') {
    return [
      `./assets/sprites/avatars/${avatarId}/doomscroll1.png`,
      `./assets/sprites/avatars/${avatarId}/doomscroll2.png`,
      `./assets/sprites/avatars/${avatarId}/doomscroll3.png`,
      `./assets/sprites/avatars/${avatarId}/doomscroll4.png`,
      `./assets/sprites/avatars/${avatarId}/doomscroll5.png`,
      `./assets/sprites/avatars/${avatarId}/doomscroll6.png`,
    ]
  }

  if (STUDY_LAPTOP_AVATARS.has(avatarId)) {
    return [`./assets/sprites/avatars/${avatarId}/studylaptop.png`]
  }

  return [`./assets/sprites/avatars/${avatarId}/idle.png`]
}

const STATE_MESSAGES: Record<AvatarState, string[]> = {
  studying: ['let me lock in!', 'focus time', 'study mode on'],
  doomscrolling: ['5 more minutes...', 'just one more', 'oops, lost in the feed'],
  break: ['zzz...', 'quick break', 'brb, stretching'],
}

export default function Avatar({
  avatarId,
  pose = 'laptop',
  avatarState = 'studying',
  showThoughtBubble = false,
  spriteSrc,
  frames,
  frameDurationMs = 140,
  label,
  className,
}: AvatarProps) {
  const [overrideFrames, setOverrideFrames] = useState<string[] | null>(null)
  const resolvedFrames = useMemo(() => {
    if (overrideFrames && overrideFrames.length > 0) {
      return overrideFrames
    }
    if (avatarId) {
      return buildFramesFromAvatar(avatarId, pose)
    }
    if (frames && frames.length > 0) {
      return frames
    }
    if (spriteSrc) {
      return [spriteSrc]
    }
    return []
  }, [avatarId, pose, frames, spriteSrc, overrideFrames])

  const [frameIndex, setFrameIndex] = useState(0)

  useEffect(() => {
    setOverrideFrames(null)
    setFrameIndex(0)
    if (resolvedFrames.length <= 1) {
      if (resolvedFrames.length === 1) {
        console.debug('[Avatar] frame src', resolvedFrames[0])
      }
      return
    }

    console.debug('[Avatar] frames', resolvedFrames)
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % resolvedFrames.length)
    }, frameDurationMs)

    return () => window.clearInterval(timer)
  }, [resolvedFrames, frameDurationMs])

  if (resolvedFrames.length === 0) {
    return null
  }

  const [isHovered, setIsHovered] = useState(false)
  const [bubbleText, setBubbleText] = useState('')

  const handleMouseEnter = () => {
    if (!showThoughtBubble) {
      return
    }
    const options = STATE_MESSAGES[avatarState]
    const next = options[Math.floor(Math.random() * options.length)]
    setBubbleText(next)
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
  }

  const currentFrame = resolvedFrames[frameIndex]
  const fallbackFrame =
    spriteSrc ?? (avatarId ? `./assets/sprites/avatars/${avatarId}/idle.png` : '')

  return (
    <div
      className={`avatar-sit ${className ?? ''}`.trim()}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {showThoughtBubble ? (
        <ThoughtBubble text={bubbleText} isVisible={isHovered} />
      ) : null}
      <img
        src={currentFrame}
        data-frame-src={currentFrame}
        onError={() => {
          if (fallbackFrame && currentFrame !== fallbackFrame) {
            setOverrideFrames([fallbackFrame])
          }
        }}
        alt={label ?? 'Avatar'}
        draggable={false}
      />
    </div>
  )
}
