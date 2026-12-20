import { useSyncExternalStore } from 'react'

export const STACK_MS = 680
export const TEXT_FADE_MS = 420

let stackedCopyHeld = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

export function holdStackedCopy() {
  stackedCopyHeld = true
}

export function releaseStackedCopy() {
  stackedCopyHeld = false
  emit()
}

export function notifyStackedCopy() {
  emit()
}

export function stackedCopyHeldNow() {
  return stackedCopyHeld
}

export function subscribeStackedCopy(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useStackedCopyHeld() {
  return useSyncExternalStore(subscribeStackedCopy, stackedCopyHeldNow, () => false)
}
