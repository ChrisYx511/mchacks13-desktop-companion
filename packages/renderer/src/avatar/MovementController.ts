type MovementControllerOptions = {
  onPositionChange: (x: number) => void
  onDirectionChange?: (direction: number) => void
  speedPxPerSec?: number
  boundsPadding?: number
  initialX?: number
}

export default class MovementController {
  private onPositionChange: (x: number) => void
  private onDirectionChange?: (direction: number) => void
  private speedPxPerSec: number
  private boundsPadding: number
  private boundsWidth: number
  private rafId: number | null
  private lastTime: number | null
  private isWalking: boolean
  private x: number
  private direction: number

  constructor({
    onPositionChange,
    onDirectionChange,
    speedPxPerSec = 70,
    boundsPadding = 24,
    initialX = 80,
  }: MovementControllerOptions) {
    this.onPositionChange = onPositionChange
    this.onDirectionChange = onDirectionChange
    this.speedPxPerSec = speedPxPerSec
    this.boundsPadding = boundsPadding
    this.boundsWidth = window.innerWidth
    this.rafId = null
    this.lastTime = null
    this.isWalking = false
    this.x = initialX
    this.direction = 1

    this.onPositionChange(this.x)
    this.onDirectionChange?.(this.direction)
  }

  start() {
    if (this.rafId !== null) {
      return
    }

    const tick = (time: number) => {
      if (this.lastTime === null) {
        this.lastTime = time
      }

      const deltaMs = time - this.lastTime
      this.lastTime = time

      if (this.isWalking) {
        this.update(deltaMs)
      }

      this.rafId = window.requestAnimationFrame(tick)
    }

    this.rafId = window.requestAnimationFrame(tick)
  }

  stop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.lastTime = null
  }

  setBounds(width: number) {
    this.boundsWidth = width
  }

  setWalking(isWalking: boolean) {
    this.isWalking = isWalking
  }

  setDirection(direction: number) {
    const nextDirection = direction >= 0 ? 1 : -1
    if (nextDirection === this.direction) {
      return
    }

    this.direction = nextDirection
    this.onDirectionChange?.(this.direction)
  }

  setPosition(x: number) {
    this.x = x
    this.onPositionChange(this.x)
  }

  getPosition() {
    return this.x
  }

  private update(deltaMs: number) {
    const deltaSec = deltaMs / 1000
    this.x += this.direction * this.speedPxPerSec * deltaSec

    const minX = this.boundsPadding
    const maxX = Math.max(minX, this.boundsWidth - this.boundsPadding)

    if (this.x <= minX) {
      this.x = minX
      this.setDirection(1)
    } else if (this.x >= maxX) {
      this.x = maxX
      this.setDirection(-1)
    }

    this.onPositionChange(this.x)
  }
}
