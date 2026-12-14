import { Geo, M, V, v, plus, mid, polar, tint, Y, rand, tau, pick, delta, cross } from './geometry'
export const tim = 0x72402b,
  oak = 0xa05d36,
  edge = 0xc0844c,
  dark = 0x4a2920,
  iron = 0x2f3331,
  brass = 0xd99745,
  rope = 0xc49761
export const slate = [0x8b8070, 0x978777, 0xb2a18a, 0x85776a, 0x988578, 0xb6a493]
export const blooms = [0xffba35, 0xffdf8a, 0xf46340, 0xf3948b, 0xc94032, 0xf7eed8]
export function arch(
  g: Geo,
  x: number,
  y: number,
  z: number,
  r: number,
  col: number,
  t = M.Wood,
  start = 0,
  end = Math.PI,
  depth = 0.06,
  n = 14,
  th = 0.06,
) {
  const at = (a: number) => v(x + Math.cos(a) * r, y + Math.sin(a) * r, z)
  for (let i = 0; i < n; i++) {
    const a = start + ((end - start) * i) / n,
      b = start + ((end - start) * (i + 1)) / n
    g.beam(at(a - 0.01), at(b + 0.01), depth, th, col, t)
  }
}
export function pot(g: Geo, x: number, y: number, z: number, r: number, h: number, col = 0xb35731) {
  g.cyl(x, y, z, r * 0.69, r, h * 0.88, col, 10, M.Matte)
  g.cyl(x, y + h * 0.76, z, r * 1.05, r * 1.07, h * 0.24, tint(col, 1.1), 10, M.Matte)
  g.cyl(x, y + h, z, r * 0.89, r * 0.88, 0.004, 0x412718, 10, M.Matte)
}
export function leaf(g: Geo, p: V, q: V, w: number, c: number, bend = 0.06, axis = Y) {
  const side = cross(delta(p, q), axis).multiplyScalar(w)
  const s = plus(mid(p, q), Y, bend),
    a = plus(s, side),
    b = plus(s, side, -1),
    m = plus(s, Y, w * 0.38)
  const root = tint(c, 0.54),
    tip = tint(c, 1.18)
  g.tri(p, a, m, [root, c, c], M.Leaf)
  g.tri(a, q, m, [c, tip, c], M.Leaf)
  g.tri(m, b, p, [c, c, root], M.Leaf)
  g.tri(m, q, b, [c, tip, c], M.Leaf)
}
export function daisy(g: Geo, p: V, r: number, c: number, slant = 0.36, angle = 0) {
  const d = polar(angle, Math.sin(slant), Math.cos(slant))
  const u = cross(d, v(0.6, 0, 0.8)),
    w = cross(u, d)
  const pt = (a: number, R: number, h: number) =>
    plus(plus(plus(p, u, R * r * Math.cos(a)), w, R * r * Math.sin(a)), d, h * r)
  for (let j = 0; j < 6; j++) {
    const a = (tau * j) / 6
    g.quad(p, pt(a - 0.48, 0.71, 0.22), pt(a, 1, 0.35), pt(a + 0.48, 0.71, 0.22), c, M.Leaf, d)
  }
  g.tri(pt(0, 0.44, 0.2), pt(2.1, 0.44, 0.2), pt(4.2, 0.44, 0.2), 0xffb323, M.Leaf, d)
}
export function sprig(g: Geo, p: V, r: number, c = 0x729130, flower = 0) {
  for (let j = 0; j < 8; j++) {
    const a = j * 2.44 + rand(-0.5, 0.5),
      l = rand(0.56, 1.16)
    leaf(g, p, plus(p, polar(a, l * r, r * rand(0.06, 0.99))), r * 0.23, tint(c, rand(0.83, 1.14)), r * 0.37)
  }
  if (!flower) return
  for (let i = 0; i < 4; i++) {
    const a = rand(0, tau),
      b = plus(p, polar(a, r * rand(0.2, 0.76), r * rand(0.85, 1.6)))
    g.rod(p, b, r * 0.033, r * 0.018, c, 3, M.Leaf, false)
    daisy(g, b, r * rand(0.24, 0.45), tint(flower, rand(0.83, 1.12)), rand(0.45, 1.22), a)
  }
}
export function planter(g: Geo, x: number, y: number, z: number, l: number, w: number, h: number) {
  g.box(x, y + h * 0.47, z, l, h * 0.94, w, tim)
  g.box(x, y + h * 0.93, z, l + 0.032, h * 0.16, w + 0.035, oak)
  g.box(x, y + h * 1.02, z, l - 0.061, 0.012, w - 0.045, 0x402b21, M.Matte)
  for (const s of [-1, 1])
    g.box(x + s * (l * 0.5 - 0.11), y + h * 0.47, z, 0.05, h * 0.94, w + 0.02, iron, M.Metal)
  for (let i = -l * 0.5 + 0.09; i < l * 0.5; i += 0.17) {
    sprig(
      g,
      v(x + i, y + h, z + rand(-0.087, 0.087)),
      rand(0.145, 0.24),
      pick([0x719538, 0x496b31, 0x667e2c]),
      pick(blooms),
    )
    if (rand() < 0.25) vine(g, v(x + i, y + h, z + w * 0.45), 0.38)
  }
}
export function vine(g: Geo, p: V, h: number) {
  const q = plus(p, v(rand(-0.12, 0.12), -h, 0.06))
  g.rod(p, q, 0.011, 0.006, 0x506023, 4, M.Leaf, false)
  for (let i = 0; i < 8; i++) {
    const a = mid(p, q, i / 8),
      b = plus(a, v(0.1 * (i % 2 ? 1 : -1), rand(-0.17, -0.05), 0.04))
    leaf(g, a, b, 0.064, pick([0x617d28, 0x8d9a2c, 0x476322]), 0.01, v(0, 0, 1))
  }
}
export function barrel(g: Geo, x: number, y: number, z: number, r = 0.37, h = 0.92, open = false) {
  const p = v(x, y, z),
    n = 13
  for (let i = 0; i < n; i++) {
    const c = tint(oak, rand(0.74, 1.12)),
      a = (tau * i) / n,
      b = (tau * (i + 0.975)) / n
    const f = (a: number, k: number, H: number) => plus(p, polar(a, r * k, h * H))
    g.quad(f(a, 0.88, 0), f(a, 1, 0.51), f(b, 1, 0.51), f(b, 0.88, 0), c, M.Wood)
    g.quad(f(a, 1, 0.51), f(a, 0.88, 1), f(b, 0.88, 1), f(b, 1, 0.51), c, M.Wood)
  }
  for (const f of [0.065, 0.25, 0.76, 0.94]) {
    const R = r * (1.027 - Math.abs(0.5 - f) * 0.24)
    g.cyl(x, y + f * h, z, R, R, h * 0.058, iron, n, M.Metal, false)
  }
  g.cyl(x, y + 0.026, z, 0.85 * r, 0.872 * r, h - 0.039, open ? 0x29312a : 0x90572e, n, M.Wood)
  if (!open) g.box(x, y + h - 0.008, z, r * 1.57, 0.023, 0.08, tim)
}
export function watering(g: Geo, x: number, y: number, z: number) {
  const c = 0x62918a
  g.cyl(x, y, z, 0.168, 0.15, 0.299, c, 12, M.Metal)
  for (const Y of [y + 0.014, y + 0.268]) g.cyl(x, Y, z, 0.172, 0.166, 0.02, 0x91bab0, 12, M.Metal)
  g.cyl(x, y + 0.296, z, 0.121, 0.12, 0.006, 0x262e26, 12, M.Matte)
  g.rod(v(x + 0.12, y + 0.061, z), v(x + 0.43, y + 0.325, z), 0.065, 0.026, c, 7, M.Metal)
  g.rod(v(x + 0.41, y + 0.304, z), v(x + 0.49, y + 0.39, z), 0.025, 0.074, brass, 8, M.Metal)
  arch(g, x - 0.12, y + 0.15, z, 0.122, c, M.Metal, 1.36, 4.95, 0.024, 8, 0.026)
  arch(g, x, y + 0.293, z, 0.152, c, M.Metal, 0, Math.PI, 0.023, 10, 0.023)
}
export function firewood(g: Geo, p: V, n: number, rows: number) {
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n - j; i++) {
      const a = plus(p, v((i - (n - 1 - j) * 0.5) * 0.24, 0.118 + j * 0.203, rand(-0.03, 0.04)))
      const b = plus(a, v(0.006, 0.005, rand(0.52, 0.69)))
      g.rod(a, b, 0.121, 0.121, pick([tim, dark, 0x603627]), 8)
      g.rod(b, plus(b, v(0, 0, 0.013)), 0.106, 0.106, tint(edge, rand(0.86, 1.21)), 8)
      if (rand() < 0.6) g.rod(b, plus(b, v(0, 0, 0.015)), 0.035, 0.042, oak, 6)
    }
}
export function railing(g: Geo, a: V, b: V, h = 0.82) {
  // End points are actual post centres, so every horizontal member has bearing.
  for (const y of [0.145, h]) {
    g.beam(plus(a, Y, y), plus(b, Y, y), y == h ? 0.135 : 0.089, y == h ? 0.095 : 0.078, y == h ? oak : tim)
  }
  const n = Math.ceil(a.distanceTo(b) / 0.26)
  for (let i = 1; i < n; i++) {
    const q = mid(a, b, i / n)
    g.beam(plus(q, Y, 0.145), plus(q, Y, h), 0.051, 0.051, tim)
  }
}
export function tiles(g: Geo, p: V, run: V, slope: V, cols: number, rows: number, colors: number[]) {
  // Origin at ridge, run parallel to ridge, slope toward eave.
  const N = cross(run, slope)
  if (N.y < 0) N.negate()
  const at = (u: number, t: number, h: number) => plus(plus(plus(p, run, u), slope, t), N, h)
  const end = at(1, 1, 0)
  g.block(
    mid(p, end),
    run.clone().multiplyScalar(0.5),
    slope.clone().multiplyScalar(0.5),
    cross(run, slope).multiplyScalar(0.062),
    dark,
  )
  for (let i = 0; i < rows; i++) {
    const off = (i % 2) * 0.5
    for (let j = 0; j < cols + off; j++) {
      const a = Math.max(0, (j - off) / cols),
        b = Math.min(1, (j + 1 - off) / cols)
      const t = i / rows,
        s = (i + 1 + rand(0.042, 0.113)) / rows
      const c = pick(colors),
        d = rand(0.003, 0.016)
      const A = at(a, t, 0.066),
        B = at(b, t, 0.066),
        C = at(b, s, 0.123 + d),
        D = at(a, s, 0.123 + d)
      const E = at(b, s, 0.062),
        F = at(a, s, 0.062)
      g.quad(A, B, C, D, c, M.Tile, N)
      g.quad(D, C, E, F, tint(c, 0.72), M.Tile)
      g.tri(A, D, F, tint(c, 0.84), M.Tile)
      g.tri(B, C, E, tint(c, 0.82), M.Tile)
    }
  }
}
export const clay = [0xa94725, 0xb3502a, 0xce6532, 0xad4d2b, 0xc45a2e, 0xba5129, 0x953e24, 0xd16d37]
export const shale = [0x4b6563, 0x516660, 0x3a5457, 0x4d6060, 0x5d7063, 0x435453, 0x596961]
export function roofCap(g: Geo, p: V, q: V, r: number, colors = clay) {
  const n = Math.ceil(p.distanceTo(q) / (3.25 * r))
  for (let i = 0; i < n; i++)
    g.rod(mid(p, q, i / n), mid(p, q, (i + 1.05) / n), r * 0.87, r, pick(colors), 8, M.Tile)
}
