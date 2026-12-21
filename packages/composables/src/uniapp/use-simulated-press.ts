import { useTimeout } from './use-timeout'

export interface PressTouchEvent {
  touches: ArrayLike<{ clientX: number, clientY: number }>
}

export interface UseSimulatedPressOptions {
  start?: () => void
  move?: (event: PressTouchEvent, extra: { delta: { x: number, y: number } }) => void
  end?: () => void
  duration?: number
}

export function useSimulatedPress(options: UseSimulatedPressOptions = {}) {
  const { start, move, end, duration = 500 } = options

  let downCoord = { x: 0, y: 0 }
  let isPressing = false

  const {
    start: triggerPressLater,
    stop: cancelTriggerPress,
    isPending: isWaitingToTriggerPress,
  } = useTimeout(() => {
    isPressing = true
    start?.()
  }, duration)

  const onTouchStart = (event: PressTouchEvent) => {
    downCoord = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    }
    triggerPressLater()
  }

  const onTouchMove = (event: PressTouchEvent) => {
    const moveCoord = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    }
    if (isPressing) {
      move?.(event, {
        delta: {
          x: moveCoord.x - downCoord.x,
          y: moveCoord.y - downCoord.y,
        },
      })
    }
    else if (isWaitingToTriggerPress.value) {
      const distance = Math.hypot(moveCoord.x - downCoord.x, moveCoord.y - downCoord.y)
      if (distance > 10) {
        cancelTriggerPress()
      }
    }
  }

  const onTouchEnd = () => {
    cancelTriggerPress()

    if (isPressing) {
      isPressing = false
      end?.()
    }
  }

  return [onTouchStart, onTouchMove, onTouchEnd] as const
}
