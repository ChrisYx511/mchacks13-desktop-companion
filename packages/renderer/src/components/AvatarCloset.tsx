type AvatarClosetProps = {
  avatarIds: string[]
  selectedAvatarId: string
  setSelectedAvatarId: (avatarId: string) => void
  onClose: () => void
}

const getThumbnailSrc = (avatarId: string) =>
  `./assets/sprites/avatars/${avatarId}/idle.png`

export default function AvatarCloset({
  avatarIds,
  selectedAvatarId,
  setSelectedAvatarId,
  onClose,
}: AvatarClosetProps) {
  return (
    <div className="closet-backdrop" role="dialog" aria-label="Avatar closet">
      <div className="closet-panel">
        <div className="closet-header">
          <div className="closet-title">Choose your avatar</div>
          <button type="button" className="closet-close" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="closet-grid">
          {avatarIds.map((avatarId) => {
            const isSelected = avatarId === selectedAvatarId
            return (
              <button
                key={avatarId}
                type="button"
                className={`closet-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => setSelectedAvatarId(avatarId)}
              >
                <img
                  src={getThumbnailSrc(avatarId)}
                  alt={`${avatarId} avatar`}
                  draggable={false}
                />
                <span className="closet-label">{avatarId}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
