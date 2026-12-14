import { v, V, clamp, smooth, noise } from './geometry'
// World coordinates in metres. Positive Z faces the brook.
export const home = v(-2.23, 0, -1.24),
  arbor = v(5.54, 0, 0.27),
  well = v(-7.65, 0, 3.4)
export const waterY = -0.48
export const bridgeX = 1.82,
  bridgeZ = 8.35,
  bridgeAngle = 0.32
export const stream = (x: number) =>
  bridgeZ -
  1.72 * Math.sin((x - bridgeX) * 0.23) -
  0.46 * Math.sin((x - bridgeX) * 0.56) +
  0.45 * Math.sin((x - bridgeX) * 0.11)
export const width = (x: number) =>
  1.78 +
  0.33 * Math.sin(0.53 * x - 1) +
  0.21 * Math.sin(1.53 * x + 2) +
  0.35 * (1 - smooth(0, 4, Math.abs(x - 7)))
export function bank(x: number, z: number) {
  return Math.abs(z - stream(x)) - width(x)
}
export const range = (x: number, z: number) => Math.hypot(x * 0.91, z * 1.02)
export function height(x: number, z: number) {
  const d = bank(x, z)
  const hills =
    smooth(10, 26, range(x, z)) *
      (0.7 + 3.8 * noise(x * 0.091, z * 0.085) + 2.3 * noise(x * 0.037, z * 0.038)) +
    smooth(22, 50, range(x, z)) * (2 + 10 * noise(x * 0.037, z * 0.06))
  const wild =
    smooth(0, 2, Math.max(Math.abs(x) - 10.5, z - 4.6, -z - 5.6)) * 0.34 + smooth(9, 16, range(x, z)) * 0.66
  const r = (noise(x * 0.56 + 2, z * 0.52) - 0.5) * 0.43 + (noise(x * 1.7, z * 1.7) - 0.5) * 0.085
  const land = (hills + r * wild) * smooth(-0.5, 3, d)
  return (
    land -
    0.91 * (1 - smooth(-0.77, 0.91, d)) +
    0.045 * Math.sin(z * 3 + x * 3.1) * (1 - smooth(0.15, 1.25, Math.abs(d)))
  )
}
export function ground(x: number, z: number, lift = 0) {
  return v(x, height(x, z) + lift, z)
}
type P = [number, number]
// Sample Hermite curves into segments, used both for the paving and vegetation mask.
function route(nodes: P[], r: number) {
  const pts: P[] = []
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[Math.max(0, i - 1)],
      b = nodes[i],
      c = nodes[i + 1],
      d = nodes[Math.min(i + 2, nodes.length - 1)]
    for (let j = 0; j < 6; j++) {
      const t = j / 6
      const coord = (k: number) =>
        b[k] +
        0.5 *
          t *
          (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (-a[k] + 3 * b[k] - 3 * c[k] + d[k])))
      pts.push([coord(0), coord(1)])
    }
  }
  pts.push(nodes[nodes.length - 1])
  return pts.slice(1).map(([x, z], i) => {
    const [a, b] = pts[i],
      dx = x - a,
      dz = z - b
    return { x: a, z: b, dx, dz, r, inv: 1 / (dx * dx + dz * dz) }
  })
}
const paths = [
  ...route(
    [
      [-1.14, 2.8],
      [-1.04, 4.15],
      [-0.52, 4.8],
      [0.46, 5.42],
      [1.13, 6.38],
      [1.85, 8.32],
      [2.75, 10.96],
      [3.42, 12.15],
      [5.2, 13.7],
      [6.7, 17.5],
      [6.7, 24],
    ],
    0.73,
  ),
  ...route(
    [
      [-0.23, 5.06],
      [1.85, 4.59],
      [4.38, 3.77],
      [5.48, 2.5],
      [5.54, 1.72],
    ],
    0.49,
  ),
  ...route(
    [
      [-0.64, 4.77],
      [-2.37, 4.52],
      [-4.14, 4.31],
      [-6.4, 3.92],
      [-6.89, 2.3],
      [-6.7, -0.05],
      [-6.8, -3.9],
      [-5.9, -6.4],
    ],
    0.46,
  ),
  ...route(
    [
      [2.64, 4.42],
      [2.72, 2.15],
      [2.39, -0.44],
      [2.73, -2.63],
      [4.76, -3.5],
      [10.48, -3.6],
    ],
    0.39,
  ),
]
export function trail(x: number, z: number) {
  if (Math.abs(x) > 12 || z < -7 || z > 25) return 10
  let best = 10
  for (const s of paths) {
    const dx = x - s.x,
      dz = z - s.z
    if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue
    const f = clamp((s.dx * dx + s.dz * dz) * s.inv)
    best = Math.min(best, Math.sqrt((dx - f * s.dx) ** 2 + (dz - f * s.dz) ** 2) - s.r)
  }
  return best
}
export function occupied(x: number, z: number, e = 0.0) {
  return (
    (Math.abs(x - home.x) < 3.87 + e && z > home.z - 2.88 - e && z < home.z + 3.85 + e) ||
    (Math.abs(x - arbor.x) < 2.58 + e && Math.abs(z - arbor.z) < 2.03 + e) ||
    (Math.abs(x - well.x) < 1.03 + e && Math.abs(z - well.z) < 0.96 + e) ||
    (x < -7.47 + e && x > -11.1 - e && z < 1.62 + e && z > -3.35 - e) ||
    (x > 4.16 - e && x < 7.59 + e && z < -3.94 + e && z > -5.32 - e) ||
    (Math.abs(x - bridgeX - (z - bridgeZ) * 0.331) < 0.83 + e && Math.abs(z - bridgeZ) < 3.32 + e) ||
    (Math.abs(x + 1.04) < 1.04 + e && z > 2.24 && z < 3.67 + e)
  )
}
export type Glow = { p: V; size: number; group: 'home' | 'oil'; power: number }
export type Lights = { points: V[]; scale: number; glows: Glow[]; oil: V; smoke: V }
export const lights: Lights = { points: [], scale: 1, glows: [], oil: v(), smoke: v() }
