import type { PressTouchEvent } from './use-simulated-press'

function toPressTouchEvent(event: MouseEvent): PressTouchEvent {
  return {
    touches: [{ clientX: event.clientX, clientY: event.clientY }],
  }
}

export function useMouseDown(
  startCallback?: (event: PressTouchEvent) => void,
  moveCallback?: (event: PressTouchEvent) => void,
  endCallback?: (event: PressTouchEvent) => void,
) {
  return (event: MouseEvent) => {
    // #ifdef WEB
    if ('ontouchstart' in document) {
      return
    }

    startCallback?.(toPressTouchEvent(event))

    const moveHandler = (event: MouseEvent) => {
      event.preventDefault()
      moveCallback?.(toPressTouchEvent(event))
    }

    const upHandler = (event: MouseEvent) => {
      endCallback?.(toPressTouchEvent(event))
      document.removeEventListener('mousemove', moveHandler)
      document.removeEventListener('mouseup', upHandler)
    }

    document.addEventListener('mousemove', moveHandler)
    document.addEventListener('mouseup', upHandler)
    // #endif
  }
}
