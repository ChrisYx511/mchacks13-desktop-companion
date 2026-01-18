type SpriteAnimatorOptions = {
  element: HTMLElement
  frames: string[]
  frameDurationMs?: number
  loop?: boolean
}

export default class SpriteAnimator {
  private element: HTMLElement
  private frames: string[]
  private frameDurationMs: number
  private loop: boolean
  private frameIndex: number
  private timerId: number | null

  constructor({
    element,
    frames,
    frameDurationMs = 120,
    loop = true,
  }: SpriteAnimatorOptions) {
    this.element = element
    this.frames = frames
    this.frameDurationMs = frameDurationMs
    this.loop = loop
    this.frameIndex = 0
    this.timerId = null

    if (this.frames.length > 0) {
      this.applyFrame(0)
    }
  }

  setFrames(frames: string[], frameDurationMs = this.frameDurationMs, loop = this.loop) {
    this.frames = frames
    this.frameDurationMs = frameDurationMs
    this.loop = loop
    this.frameIndex = 0
    this.applyFrame(0)

    if (this.timerId !== null) {
      this.start()
    }
  }

  setStaticFrame(frame: string) {
    this.frames = [frame]
    this.frameIndex = 0
    this.stop()
    this.applyFrame(0)
  }

  start() {
    this.stop()

    if (this.frames.length <= 1) {
      return
    }

    this.timerId = window.setInterval(() => {
      const nextIndex = this.frameIndex + 1
      if (nextIndex >= this.frames.length) {
        if (!this.loop) {
          this.stop()
          return
        }
        this.frameIndex = 0
      } else {
        this.frameIndex = nextIndex
      }

      this.applyFrame(this.frameIndex)
    }, this.frameDurationMs)
  }

  stop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId)
      this.timerId = null
    }
  }

  destroy() {
    this.stop()
  }

  private applyFrame(index: number) {
    if (!this.frames[index]) {
      return
    }

    this.element.style.backgroundImage = `url("${this.frames[index]}")`
  }
}
