import { Geo, M, V, v, Y, plus, mid, polar, rand, tint, pick, smooth, tau } from './geometry'
import { bank, ground, occupied, trail, range } from './site'
const bark = 0x583829
function trunk(g: Geo, p: V, q: V, r: number, close: boolean) {
  g.rod(p, q, r, r * 0.247, tint(bark, rand(0.73, 1.17)), close ? 9 : 5, close ? M.Wood : M.Far)
  if (close) {
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6 + rand(-0.25, 0.25)
      const end = plus(p, polar(a, rand(1.8, 2.82) * r, 0.024))
      g.rod(plus(p, Y, r * rand(1.23, 2.53)), end, r * 0.636, r * 0.214, bark, 5)
    }
  }
}
// Hanging perimeter, radial ridges and irregularly spaced branch tips break up the fir silhouette.
export function fir(g: Geo, p: V, h: number, lod: number) {
  const close = lod === 0
  const q = plus(p, v(rand(-0.041, 0.041) * h, h, rand(-0.028, 0.028) * h))
  trunk(g, p, mid(p, q, 0.948), 0.023 * h, close)
  const r = h * rand(0.133, 0.228),
    start = rand(0.134, 0.347)
  const c = pick([0x2c5740, 0x295440, 0x34603e, 0x43693d, 0x285740, 0x466332, 0x2e6247, 0x49683a])
  const count = close ? 10 : lod === 1 ? 8 : 5
  if (close)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        b = mid(p, q, rand(0.156, 0.54))
      g.rod(
        b,
        plus(b, polar(a, r * rand(0.326, 0.86), rand(-0.52, 0.113))),
        h * 0.006,
        0.015,
        bark,
        5,
        M.Wood,
        false,
      )
    }
  const material = close ? M.SoftLeaf : M.Far
  for (let i = 0; i < count; i++) {
    const t = i / count,
      f = start + (1 - start) * t
    const b = mid(p, q, f),
      top = mid(p, q, Math.min(1, f + rand(0.15, 0.236)))
    const R = r * (1 - t * 0.776) * rand(0.82, 1.16),
      L = R * 0.34
    const C = tint(c, (0.77 + 0.53 * t) * rand(0.89, 1.1))
    const lobes = close ? 11 : lod === 1 ? 8 : 5,
      n = lobes * 2
    const off = rand(0, tau)
    const pts = Array.from({ length: n }, (_, k) => {
      const a = (k * tau) / n + off + rand(-0.066, 0.066)
      return plus(
        b,
        polar(
          a,
          R * (k % 2 ? rand(0.842, 1.226) : rand(0.527, 0.847)),
          L * (k % 2 ? rand(-0.68, 0.08) : rand(0.11, 0.683)),
        ),
      )
    })
    const P = plus(b, Y, L * 0.22)
    for (let k = 0; k < n; k++) {
      const A = pts[k],
        B = pts[(k + 1) % n],
        a = ((k + 0.5) * tau) / n + off,
        normal = polar(a, 0.89, 0.47)
      const col = tint(C, rand(0.843, 1.118)),
        tip = tint(col, 1.27)
      if (!close) {
        g.tri(A, B, top, [col, tip, tint(col, 0.58)], material, normal)
        continue
      }
      const U = plus(mid(A, top, 0.34), polar(a, R * 0.097, 0.064))
      g.tri(A, B, U, [tip, col, col], material, normal)
      g.tri(U, B, top, [col, col, tint(col, 0.539)], material, normal)
      g.tri(U, top, A, [col, tint(col, 0.524), tip], material, normal)
      g.tri(P, B, A, [tint(C, 0.374), col, col], material, polar(a, 0.6, -0.65))
      for (let j = 0; j < 3; j++) {
        const m = mid(A, B, (j + 0.5) / 3)
        const d = plus(m, polar(a, rand(0.039, 0.197) * R, -R * rand(0.036, 0.186)))
        g.tri(mid(A, B, (j - 0.37) / 3), mid(m, U, 0.46), d, [col, col, tip], material, normal)
        g.tri(mid(A, B, (j + 1.38) / 3), mid(m, U, 0.46), d, [col, col, tip], material, normal)
      }
    }
  }
}
// Tufts are made from bent, overlapping leaf fans. A canopy-normal field unifies the lighting.
function tuft(g: Geo, p: V, r: number, c: number, detail: number) {
  const t = detail === 0 ? M.SoftLeaf : M.Far
  const R = rand(0.641, 0.953)
  g.oval(p, r, r * R, r * 0.919, tint(c, 0.827), t, detail === 0, 0.214)
  if (detail === 2) return
  for (let i = 0; i < (detail ? 18 : 82); i++) {
    const a = rand(0, tau),
      f = rand(-0.88, 1),
      l = Math.sqrt(1 - f * f)
    const normal = polar(a, l, f),
      q = plus(p, polar(a, r * l, r * f * R), rand(0.81, 1.038))
    const C = tint(c, rand(0.73, 1.151) * (0.943 + 0.302 * f))
    const w = rand(0.109, 0.322) * r,
      A = plus(q, polar(a + 1.58, w, 0.091 * w)),
      B = plus(q, polar(a - 1.58, w, 0.153 * w))
    const end = plus(q, polar(a, w * 1.472, w * (f - 0.57)))
    const m = plus(q, Y, w * 0.985)
    g.tri(A, m, end, [C, C, tint(C, 1.214)], t, normal)
    g.tri(end, m, B, [tint(C, 1.21), C, C], t, normal)
    if (detail === 0) {
      const K = plus(mid(A, end), Y, -0.46 * w)
      g.tri(A, K, m, [C, tint(C, 1.22), C], t, normal)
      g.tri(plus(B, polar(a, 0.71 * w, -w * 0.38)), end, m, [tint(C, 1.22), C, C], t, normal)
    }
  }
}
export function broadleaf(g: Geo, p: V, h: number, lod: number, gold = false) {
  const side = rand(0, tau),
    R = h * rand(0.229, 0.334)
  const c = gold
    ? pick([0xbf8d27, 0xca9a28, 0xbc9b2f, 0xb3a22e])
    : pick([0x517825, 0x73882c, 0x567928, 0x679731, 0x476728, 0x799b28, 0x83a527])
  const b = plus(p, polar(side, h * 0.072, h * 0.417)),
    t = plus(b, polar(side - 0.986, h * 0.071, h * 0.445))
  trunk(g, p, b, h * 0.044, lod === 0)
  g.rod(b, t, h * 0.029, h * 0.008, bark, 7)
  const n = lod === 0 ? 12 : 8
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1),
      a = i * 2.4 + side + rand(-0.31, 0.31)
    const A = mid(b, t, f * 0.867),
      q = plus(A, polar(a, R * (1 - 0.86 * f), h * rand(0.112, 0.22))),
      B = mid(A, q, 0.46)
    B.y -= h * 0.039
    g.rod(A, B, 0.018 * h, 0.012 * h, bark, 6)
    g.rod(B, q, 0.012 * h, 0.006 * h, bark, 5)
    tuft(g, q, rand(0.421, 0.801) * R, tint(c, 0.782 + 0.273 * f), lod)
    if (lod === 0) {
      const P = plus(B, polar(a + 1.49, R * 0.425, h * 0.099))
      g.rod(B, P, 0.008 * h, 0.003 * h, bark, 5)
      tuft(g, P, 0.398 * R, tint(c, rand(0.716, 1.126)), lod)
    }
  }
}
export function shrubs(g: Geo, n: number) {
  for (let i = 0; i < n; i++) {
    const x = rand(-19, 19),
      z = rand(-15, 19)
    if (bank(x, z) < 0.469 || trail(x, z) < 0.68 || occupied(x, z, 0.675)) continue
    const r = rand(0.299, 0.889) * (0.55 + 0.6 * smooth(6, 12, range(x, z)))
    const c = pick([0x5f8125, 0x527626, 0x748a27, 0x406729, 0x729b32, 0x446a2e])
    for (let j = 0; j < 3; j++) {
      const q = ground(x + rand(-0.68, 0.68) * r, z + rand(-0.474, 0.474) * r, r * 0.33)
      tuft(g, q, r * rand(0.43, 0.912), tint(c, rand(0.78, 1.18)), 1)
    }
  }
}
export type Tree = { root: V; h: number; radius: number }
export function forest(index: Tree[], emit: (g: Geo, level: number) => void) {
  const trees: V[] = []
  let g = new Geo()
  const add = (x: number, z: number, h: number, pine: boolean, level: number, yellow = false) => {
    const p = ground(x, z, -0.207)
    if (z < -6 && level !== 0) h *= 0.85
    if (pine) fir(g, p, h, level)
    else broadleaf(g, p, h, level, yellow)
    const radius = g.markTree(index.length, p)
    index.push({ root: p, h, radius })
    trees.push(p)
    if (g.pos.length > 420000) emit(g, level)
  }
  // A continuous tree line rings the clearing, with staggered openings toward the brook.
  add(-10.65, 4.674, 10.56, false, 0, true)
  add(11.13, 3.857, 11.26, false, 0)
  add(-9.17, -5.68, 10.22, false, 0)
  add(8.845, -4.956, 8.61, false, 0, true)
  add(-6.4, 13.064, 9.34, false, 0)
  add(12.88, 10.266, 8.336, false, 0)
  add(3.37, -7.524, 10.353, true, 0)
  add(-7.774, -8.623, 14.249, true, 0)
  add(12.067, -0.985, 12.673, true, 0)
  for (const level of [0, 1, 2]) {
    const min = [0, 16, 31][level],
      max = [16, 31, 72][level]
    for (let i = 0; i < [390, 1460, 3610][level]; i++) {
      const a = rand(0, tau),
        r = rand(min, max),
        x = r * Math.cos(a),
        z = r * Math.sin(a),
        R = range(x, z)
      if (level === 0 && ((x > -12 && x < 10.5 && z > -7.61 && z < 11.73) || (z > 8 && x > -6 && x < 12)))
        continue
      if (level === 1 && z > 10 && z < 22.5 && x > -5.5 && x < 12.5) continue
      if (R < 7.97 || bank(x, z) < 1.016 || trail(x, z) < 0.763) continue
      const space = level === 2 ? 2.354 : rand(1.72, 3.41)
      if (trees.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < space * space)) continue
      const pine = rand() > 0.214 || level === 2
      add(x, z, rand(6.3, 14.764) * (pine ? 1 : 0.779) * (level === 2 ? 1.34 : 1), pine, level, rand() < 0.22)
    }
    if (g.pos.length) emit(g, level)
  }
}
