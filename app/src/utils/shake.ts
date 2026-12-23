import { useEffect, useState } from 'react'

type ShakeState = 'unsupported' | 'needs-permission' | 'active'

type MotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

const THRESHOLD = 30 // summed per-axis change in m/s² that counts as a jolt
const WINDOW_MS = 900
const COOLDOWN_MS = 2000

function detect(): ShakeState {
  if (typeof DeviceMotionEvent === 'undefined') return 'unsupported'
  if (navigator.maxTouchPoints === 0) return 'unsupported' // desktop: knob only
  return typeof (DeviceMotionEvent as MotionEventWithPermission).requestPermission === 'function'
    ? 'needs-permission'
    : 'active'
}

/** Calls `onShake` when the phone is shaken. iOS needs `request()` from a tap first. */
export function useShake(onShake: () => void) {
  const [state, setState] = useState<ShakeState>(detect)

  useEffect(() => {
    if (state !== 'active') return
    let last: [number, number, number] | null = null
    let jolts: number[] = []
    let blockedUntil = 0
    const handle = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity
      if (!a || a.x === null || a.y === null || a.z === null) return
      const now = performance.now()
      if (last && now > blockedUntil) {
        const delta = Math.abs(a.x - last[0]) + Math.abs(a.y - last[1]) + Math.abs(a.z - last[2])
        if (delta > THRESHOLD) {
          jolts = [...jolts.filter((t) => now - t < WINDOW_MS), now]
          if (jolts.length >= 3) {
            jolts = []
            blockedUntil = now + COOLDOWN_MS
            onShake()
          }
        }
      }
      last = [a.x, a.y, a.z]
    }
    window.addEventListener('devicemotion', handle)
    return () => window.removeEventListener('devicemotion', handle)
  }, [state, onShake])

  const request = () => {
    ;(DeviceMotionEvent as MotionEventWithPermission)
      .requestPermission?.()
      .then((r) => setState(r === 'granted' ? 'active' : 'unsupported'))
      .catch(() => setState('unsupported'))
  }

  return { state, request }
}
