/**
 * Velocity change to give a paper while the knob is turned: a swirl around the globe's
 * vertical axis plus random upward kicks and jitter, so every spin is different.
 * `frameScale` is dt * 60 so the effect is independent of frame rate.
 */
export function stirVelocity(
  x: number,
  z: number,
  power: number,
  frameScale: number,
  rand: () => number,
): [number, number, number] {
  const len = Math.hypot(x, z) || 1
  const swirl = 0.35 * power * frameScale
  const noise = 0.4 * power * frameScale
  return [
    (-z / len) * swirl + (rand() - 0.5) * noise,
    rand() * 0.5 * power * frameScale,
    (x / len) * swirl + (rand() - 0.5) * noise,
  ]
}
