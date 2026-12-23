/** World-space y of the bottom of the globe (top of the base). */
export const BASE_Y = 1.2
/** Radius of the opening at the bottom of the globe. */
export const HOLE_RADIUS = 0.5
/** One full turn of the knob, in radians. */
export const TURN = Math.PI * 2
/** Papers in the globe after which the soft "crowded" warning shows. */
export const SOFT_WARNING_COUNT = 12
/** Folded paper size (x, y, z). */
export const PAPER_SIZE = [0.34, 0.24, 0.12] as const

/** The globe grows a little for every 4 papers, up to a cap. */
export const globeRadius = (papersInGlobe: number) =>
  Math.min(2.2, 1.2 + 0.1 * Math.floor(papersInGlobe / 4))

export const globeCenterY = (radius: number) => BASE_Y + radius
