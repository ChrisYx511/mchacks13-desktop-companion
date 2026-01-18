export type AvatarState = 'idle' | 'walking' | 'jumping'

type AutoTransition = {
  afterMs: number
  to: AvatarState
}

export type AvatarStateConfig = {
  onEnter?: (previousState: AvatarState | null) => void
  onExit?: (nextState: AvatarState) => void
  autoTransition?: AutoTransition
}

type AvatarStateMachineOptions = {
  initial: AvatarState
  states: Record<AvatarState, AvatarStateConfig>
}

export default class AvatarStateMachine {
  private currentState: AvatarState
  private states: Record<AvatarState, AvatarStateConfig>
  private autoTimerId: number | null

  constructor({ initial, states }: AvatarStateMachineOptions) {
    this.currentState = initial
    this.states = states
    this.autoTimerId = null
  }

  getState() {
    return this.currentState
  }

  transition(nextState: AvatarState) {
    if (nextState === this.currentState) {
      return
    }

    this.clearAutoTimer()

    const previousState = this.currentState
    this.states[this.currentState]?.onExit?.(nextState)
    this.currentState = nextState
    this.states[nextState]?.onEnter?.(previousState)

    const autoTransition = this.states[nextState]?.autoTransition
    if (autoTransition) {
      this.autoTimerId = window.setTimeout(() => {
        this.transition(autoTransition.to)
      }, autoTransition.afterMs)
    }
  }

  dispose() {
    this.clearAutoTimer()
  }

  private clearAutoTimer() {
    if (this.autoTimerId !== null) {
      window.clearTimeout(this.autoTimerId)
      this.autoTimerId = null
    }
  }
}
