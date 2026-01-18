import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import StudyTable, { type Participant } from './components/StudyTable'
import Avatar from './components/Avatar'
import AvatarCloset from './components/AvatarCloset'

type AvatarId = string

type StudySession = {
  id: string
  isStudying: boolean
  participants: Participant[]
}

type Friend = {
  id: string
  name: string
  avatarId: AvatarId
  studySession: StudySession
}

const CURRENT_USER_ID = 'me'
const TABLE_SRC = './assets/furniture/study_table.png'
const AVATAR_IDS: AvatarId[] = ['frogcat', 'strawberrycat', 'applecat']
const APPROVED_APPS = [
  'Notion',
  'Visual Studio Code',
  'Microsoft Visual Studio Code',
  'VS Code',
  'VS Code - Insiders',
  'Visual Studio Code - Insiders',
  'Code',
  'Code - Insiders',
  'VSCodium',
]

const STUDY_LAPTOP_AVATARS = new Set(['strawberrycat'])
const MOTION_AVATARS = new Set(['strawberrycat'])

const getLaptopPose = (avatarId: AvatarId) =>
  STUDY_LAPTOP_AVATARS.has(avatarId)
    ? `./assets/sprites/avatars/${avatarId}/studylaptop.png`
    : `./assets/sprites/avatars/${avatarId}/idle.png`

const getIdleFrame = (avatarId: AvatarId) =>
  `./assets/sprites/avatars/${avatarId}/idle.png`

const getDoomscrollFrames = (avatarId: AvatarId) =>
  MOTION_AVATARS.has(avatarId)
    ? [
        `./assets/sprites/avatars/${avatarId}/doomscroll1.png`,
        `./assets/sprites/avatars/${avatarId}/doomscroll2.png`,
        `./assets/sprites/avatars/${avatarId}/doomscroll3.png`,
        `./assets/sprites/avatars/${avatarId}/doomscroll4.png`,
        `./assets/sprites/avatars/${avatarId}/doomscroll5.png`,
        `./assets/sprites/avatars/${avatarId}/doomscroll6.png`,
      ]
    : [getIdleFrame(avatarId)]

const getWalkFrames = (avatarId: AvatarId) =>
  MOTION_AVATARS.has(avatarId)
    ? [
        `./assets/sprites/avatars/${avatarId}/walk1.png`,
        `./assets/sprites/avatars/${avatarId}/walk2.png`,
        `./assets/sprites/avatars/${avatarId}/walk3.png`,
      ]
    : [getIdleFrame(avatarId)]

const getJumpFrame = (avatarId: AvatarId) =>
  MOTION_AVATARS.has(avatarId)
    ? `./assets/sprites/avatars/${avatarId}/jump.png`
    : getIdleFrame(avatarId)

type WindowPreview = {
  id: string
  name: string
  thumbnailDataUrl: string
}

const getElectronApi = () =>
  (window as Window & {
    electronAPI?: {
      getWindowSources?: (
        apps: string[],
        size?: { width: number; height: number },
      ) => Promise<WindowPreview[]>
    }
  }).electronAPI


function FriendItem({
  friend,
  currentUserId,
  onJoin,
  onLeave,
}: {
  friend: Friend
  currentUserId: string
  onJoin: (friendId: string) => void
  onLeave: (friendId: string) => void
}) {
  const alreadyInSession = friend.studySession.participants.some(
    (participant) => participant.id === currentUserId,
  )

  const canJoin = friend.studySession.isStudying && !alreadyInSession
  const canLeave = friend.studySession.isStudying && alreadyInSession
  const [isHovering, setIsHovering] = useState(false)
  const [preview, setPreview] = useState<WindowPreview | null>(null)
  const [isLoadingPreview, setIsLoadingPreview] = useState(false)
  const lastPreviewAt = useRef(0)
  const [previewStatus, setPreviewStatus] = useState<'idle' | 'loading' | 'empty' | 'error'>(
    'idle',
  )
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [previewMeta, setPreviewMeta] = useState<string | null>(null)

  useEffect(() => {
    if (!isHovering || !friend.studySession.isStudying || isLoadingPreview) {
      return
    }

    // SAFETY: preview is allowlisted and window-only in preload.
    const now = Date.now()
    if (now - lastPreviewAt.current < 4000) {
      return
    }
    lastPreviewAt.current = now

    const getWindowSources = getElectronApi()?.getWindowSources

    if (!getWindowSources) {
      setPreviewStatus('error')
      setPreviewError('Preload API not available.')
      return
    }

    setIsLoadingPreview(true)
    setPreviewStatus('loading')
    setPreviewError(null)
    getWindowSources(APPROVED_APPS, { width: 240, height: 140 })
      .then((sources) => {
        setPreviewMeta(`sources: ${sources.length}`)
        const first = sources[0]
        setPreview(first ?? null)
        setPreviewStatus(first ? 'idle' : 'empty')
      })
      .catch((err) => {
        setPreviewStatus('error')
        setPreviewError(err instanceof Error ? err.message : 'Unknown error.')
      })
      .finally(() => setIsLoadingPreview(false))
  }, [isHovering, friend.studySession.isStudying, isLoadingPreview])

  return (
    <div
      className="friend-item"
      onMouseEnter={() => {
        setIsHovering(true)
        setPreview(null)
        setPreviewStatus('idle')
        setPreviewError(null)
      }}
      onMouseLeave={() => {
        setIsHovering(false)
        setPreview(null)
      }}
    >
      <img
        className="friend-item__avatar"
        src={getLaptopPose(friend.avatarId)}
        alt={friend.name}
      />
      <div className="friend-item__info">
        <div className="friend-item__name">{friend.name}</div>
        <div className="friend-item__status">
          {friend.studySession.isStudying ? 'Studying' : 'Offline'}
        </div>
      </div>
      {friend.studySession.isStudying && isHovering ? (
        <button className="friend-item__action" type="button" aria-label="Spy preview">
          Spy 👀
        </button>
      ) : null}
      {canJoin ? (
        <button className="friend-item__action" type="button" onClick={() => onJoin(friend.id)}>
          Join table
        </button>
      ) : null}
      {canLeave ? (
        <button className="friend-item__action" type="button" onClick={() => onLeave(friend.id)}>
          Leave table
        </button>
      ) : null}
      {isHovering ? (
        <div className="spy-preview">
          {preview ? (
            <>
          <div className="spy-preview__title">{preview.name}</div>
          <img src={preview.thumbnailDataUrl} alt={`Preview of ${preview.name}`} />
            </>
          ) : (
            <div className="spy-preview__empty">
              {previewStatus === 'loading' && 'Loading preview...'}
              {previewStatus === 'empty' && 'No approved app windows found.'}
              {previewStatus === 'error' && 'Preview unavailable.'}
              {previewStatus === 'idle' && 'Hover to preview.'}
              {previewStatus === 'error' && previewError ? (
                <span className="spy-preview__error">{previewError}</span>
              ) : null}
              {previewMeta ? <span className="spy-preview__error">{previewMeta}</span> : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

function App() {
  const [isApprovedAppActive] = useState(true)
  const [selectedAvatarId, setSelectedAvatarId] = useState<AvatarId>('strawberrycat')
  const [isClosetOpen, setIsClosetOpen] = useState(false)
  const [nonStudyMode, setNonStudyMode] = useState<'walk' | 'jump' | 'doomscroll'>(
    'doomscroll',
  )
  const [walkX, setWalkX] = useState(0)
  const [walkDir, setWalkDir] = useState(1)
  const [friends, setFriends] = useState<Friend[]>([
    {
      id: 'friend-1',
      name: 'Mira',
      avatarId: 'applecat',
      studySession: {
        id: 'session-1',
        isStudying: true,
        participants: [
          { id: 'mira', label: 'Mira', spriteSrc: getLaptopPose('applecat') },
          { id: 'kai', label: 'Kai', spriteSrc: getLaptopPose('applecat') },
        ],
      },
    },
    {
      id: 'friend-2',
      name: 'Noah',
      avatarId: 'frogcat',
      studySession: {
        id: 'session-2',
        isStudying: false,
        participants: [{ id: 'noah', label: 'Noah', spriteSrc: getLaptopPose('frogcat') }],
      },
    },
  ])

  useEffect(() => {
    const hasApi = Boolean(getElectronApi()?.getWindowSources)
    console.info('[SpyPreview] preload available:', hasApi)
  }, [])

  const joinFriendSession = (friendId: string) => {
    setFriends((prev) =>
      prev.map((friend) => {
        if (friend.id !== friendId) {
          return friend
        }

        const alreadyInSession = friend.studySession.participants.some(
          (participant) => participant.id === CURRENT_USER_ID,
        )

        if (!friend.studySession.isStudying || alreadyInSession) {
          return friend
        }

        return {
          ...friend,
          studySession: {
            ...friend.studySession,
            participants: [
              ...friend.studySession.participants,
              {
                id: CURRENT_USER_ID,
                label: 'You',
                avatarId: selectedAvatarId,
                pose: 'laptop',
              },
            ],
          },
        }
      }),
    )
  }

  const leaveFriendSession = (friendId: string) => {
    setFriends((prev) =>
      prev.map((friend) => {
        if (friend.id !== friendId) {
          return friend
        }

        return {
          ...friend,
          studySession: {
            ...friend.studySession,
            participants: friend.studySession.participants.filter(
              (participant) => participant.id !== CURRENT_USER_ID,
            ),
          },
        }
      }),
    )
  }

  const activeFriendSession = useMemo(
    () => friends.find((friend) => friend.studySession.isStudying)?.studySession,
    [friends],
  )

  const isInStudySession = activeFriendSession?.participants.some(
    (participant) => participant.id === CURRENT_USER_ID,
  )

  const isStudying = Boolean(isInStudySession && isApprovedAppActive)
  const avatarState = isStudying
    ? 'studying'
    : isApprovedAppActive
      ? 'break'
      : 'doomscrolling'
  const currentUserParticipant: Participant = {
    id: CURRENT_USER_ID,
    label: 'You',
    avatarId: selectedAvatarId,
    pose: 'laptop',
    avatarState,
    showThoughtBubble: true,
  }

  useEffect(() => {
    if (isStudying) {
      return
    }

    const supportsMotion = MOTION_AVATARS.has(selectedAvatarId)
    let timeoutId: number | undefined

    const scheduleNext = () => {
      const roll = Math.random()
      const nextMode = supportsMotion
        ? roll < 0.45
          ? 'doomscroll'
          : roll < 0.8
            ? 'walk'
            : 'jump'
        : 'doomscroll'

      setNonStudyMode(nextMode)

      const nextDelay =
        nextMode === 'walk'
          ? 1400 + Math.random() * 800
          : nextMode === 'jump'
            ? 600
            : 1800 + Math.random() * 1200

      timeoutId = window.setTimeout(scheduleNext, nextDelay)
    }

    scheduleNext()

    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId)
      }
    }
  }, [isStudying, selectedAvatarId])

  useEffect(() => {
    if (nonStudyMode !== 'walk') {
      const avatarWidth = 140
      const centered = Math.max(0, (window.innerWidth - avatarWidth) / 2)
      setWalkX(centered)
      setWalkDir(1)
      return
    }

    let rafId: number
    let lastTime = 0
    let width = window.innerWidth
    const avatarWidth = 120
    const speed = 70

    const handleResize = () => {
      width = window.innerWidth
    }

    const tick = (time: number) => {
      if (!lastTime) {
        lastTime = time
      }
      const delta = (time - lastTime) / 1000
      lastTime = time

      setWalkX((prev) => {
        const next = prev + walkDir * speed * delta
        const minX = 0
        const maxX = Math.max(minX, width - avatarWidth)

        if (next <= minX) {
          setWalkDir(1)
          return minX
        }

        if (next >= maxX) {
          setWalkDir(-1)
          return maxX
        }

        return next
      })

      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('resize', handleResize)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.cancelAnimationFrame(rafId)
      lastTime = 0
    }
  }, [nonStudyMode, walkDir])

  const nonStudyFrames =
    nonStudyMode === 'walk'
      ? getWalkFrames(selectedAvatarId)
      : nonStudyMode === 'jump'
        ? [getJumpFrame(selectedAvatarId)]
        : getDoomscrollFrames(selectedAvatarId)

  const nonStudyFrameDuration = nonStudyMode === 'walk' ? 150 : 130

  return (
    <div className="app">
      <div className="friends-list" aria-label="Friends list">
        {friends.map((friend) => (
          <FriendItem
            key={friend.id}
            friend={friend}
            currentUserId={CURRENT_USER_ID}
            onJoin={joinFriendSession}
            onLeave={leaveFriendSession}
          />
        ))}
      </div>

      <button
        type="button"
        className="closet-toggle"
        onClick={() => setIsClosetOpen(true)}
      >
        Choose avatar
      </button>

      {isClosetOpen ? (
        <AvatarCloset
          avatarIds={AVATAR_IDS}
          selectedAvatarId={selectedAvatarId}
          setSelectedAvatarId={(avatarId) => {
            setSelectedAvatarId(avatarId)
            setIsClosetOpen(false)
          }}
          onClose={() => setIsClosetOpen(false)}
        />
      ) : null}

      {isStudying && activeFriendSession ? (
        <StudyTable
          tableSrc={TABLE_SRC}
          participants={[
            ...activeFriendSession.participants.filter(
              (participant) => participant.id !== CURRENT_USER_ID,
            ),
            currentUserParticipant,
          ]}
        />
      ) : (
        <div className="solo-avatar" style={{ transform: `translateX(${walkX}px)` }}>
          <div className={nonStudyMode === 'jump' ? 'solo-avatar__inner is-jumping' : 'solo-avatar__inner'}>
            <Avatar
              frames={nonStudyFrames}
              avatarState={nonStudyMode === 'doomscroll' ? 'doomscrolling' : 'break'}
              showThoughtBubble
              frameDurationMs={nonStudyFrameDuration}
              label="You"
              className="avatar--solo"
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default App
