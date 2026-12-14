import { Geo, M, V, v, Y, mid, plus, polar, rand, tint, mix, pick, noise, smooth, tau, clamp } from './geometry'
import { bank, ground, waterY, stream, width, range, occupied, trail } from './site'
import { daisy } from './details'
function soil(p: V) {
  const x = p.x,
    z = p.z,
    d = bank(x, z),
    r = range(x, z)
  const turf =
    noise(x * 0.43, z * 0.43) * 0.42 +
    noise(x * 1.29, z * 1.29) * 0.24 +
    noise(x * 0.135 + 31, z * 0.135) * 0.34
  const shade = smooth(8, 21, r) * 0.39
  let grass = mix(0x3a692f, 0xb3b742, smooth(0.12, 0.84, turf))
  grass = mix(grass, 0x254b38, smooth(12, 30, r))
  let c = mix(0x806e47, grass, smooth(0.08, 0.71, d + 0.26 * noise(x * 2, z * 2)))
  const path = trail(x, z) + 0.28 * (noise(x * 2, z * 2) - 0.5) + rand(-0.036, 0.036)
  if (path < 0.42)
    c = mix(c, mix(0x936838, 0xe5bf7c, noise(4 + x * 0.89, z * 0.89)), smooth(0.31, -0.127, path))
  return tint(c, (1 - shade) * rand(0.95, 1.052))
}
export function terrain(g: Geo) {
  const coords: number[] = []
  for (let i = -138; i <= 138; i++) {
    let j = Math.abs(i)
    coords.push(Math.sign(i) * (j < 92 ? j * 0.158 : 92 * 0.158 + (j - 92) * (0.18 + (j - 92) * 0.035)))
  }
  let row: V[] = [],
    cols: number[] = []
  for (let z of coords) {
    const next = coords.map((x) => ground(x, z)),
      cs = next.map(soil)
    if (row.length)
      for (let i = 1; i < row.length; i++) {
        const a = row[i - 1],
          b = next[i - 1],
          c = next[i],
          d = row[i]
        if (Math.abs(z) > 24 || Math.abs(d.x) > 24)
          g.quad(a, b, c, d, [cols[i - 1], cs[i - 1], cs[i], cols[i]], M.Far)
        else {
          g.tri(a, b, c, [cols[i - 1], cs[i - 1], cs[i]], M.Soil)
          g.tri(a, c, d, [cols[i - 1], cs[i], cols[i]], M.Soil)
        }
      }
    row = next
    cols = cs
  }
}
export function brook(g: Geo) {
  const step = 0.121,
    at = (x: number, s: number) => v(x, waterY, stream(x) + s * (width(x) + 0.57))
  for (let j = -480; j < 480; j++) {
    const x = j * step,
      t = x + step
    for (const s of [-1, 1]) {
      g.quad(at(x, 0), at(t, 0), at(t, s), at(x, s), 0xffffff, M.Water, Y)
    }
  }
}
const rocks = [0x767261, 0x868174, 0x715e51, 0x8a7e66, 0x5c6055, 0x908775, 0x4e514b]
export function rock(g: Geo, p: V, r: number, moss = true) {
  const a = rand(0, tau),
    c = pick(rocks),
    H = r * rand(0.43, 0.91)
  g.oval(p, r, H, r * rand(0.55, 0.91), c, M.Matte, r > 0.51, 0.185, a)
  if (moss && r > 0.24 && rand() < 0.63) {
    const q = plus(p, Y, H * 0.679)
    g.oval(q, r * 0.76, H * 0.357, r * 0.504, pick([0x70832a, 0x7b8832, 0x4d692e]), M.Leaf, false, 0.18, a)
  }
}
export function gravel(g: Geo) {
  for (let i = 0; i < 5250; i++) {
    const x = rand(-10, 11),
      z = rand(-5.8, 17),
      b = bank(x, z),
      t = trail(x, z)
    if (t > 0.37 || b < 0.54 || occupied(x, z)) continue
    const r = rand(0.014, 0.084)
    g.oval(
      ground(x, z, 0.006),
      r * 1.29,
      r * 0.335,
      r * 0.854,
      pick([0x967848, 0xc69c64, 0xddba83, 0xe7c891, 0xba9358]),
      M.Matte,
      false,
      0.22,
      rand(0, tau),
    )
  }
  for (let i = 0; i < 184; i++) {
    const x = rand(-10, 10),
      z = rand(-5.7, 13)
    if (trail(x, z) > -0.151 || occupied(x, z, 0.145) || bank(x, z) < 0.724) continue
    g.oval(
      ground(x, z, 0.019),
      rand(0.151, 0.342),
      0.039,
      rand(0.121, 0.239),
      pick([0xc6af89, 0xdebd85, 0xb69769, 0xc89962]),
      M.Matte,
      false,
      0.144,
      rand(-1, 1),
    )
  }
  for (let i = 0; i < 560; i++) {
    const x = rand(-24, 24),
      z = stream(x) + pick([-1, 1]) * (width(x) + rand(-0.44, 0.54))
    if (occupied(x, z, 0.12) || trail(x, z) < 0.11) continue
    const r = rand() ** 2 * 0.426 + 0.068
    rock(g, ground(x, z, -0.011), r)
  }
  for (let i = 0; i < 103; i++) {
    const x = rand(-18, 17),
      z = stream(x) + rand(-1.414, 1.414)
    if (occupied(x, z)) continue
    rock(g, v(x, waterY - rand(0.087, 0.19), z), rand(0.186, 0.546), false)
  }
  for (let i = 0; i < 270; i++) {
    const x = rand(-23, 24),
      z = rand(-21, 19)
    if (occupied(x, z, 0.5) || trail(x, z) < 0.66 || Math.hypot(x, z) < 7.5) continue
    rock(g, ground(x, z), Math.min(1, smooth(6, 16, range(x, z)) + 0.14) * rand(0.172, 1.56))
  }
  for (let i = 0; i < 146; i++) {
    const x = rand(-14, 17),
      z = stream(x) + pick([-1, 1]) * (width(x) + rand(-0.06, 0.39))
    if (occupied(x, z)) continue
    reeds(g, ground(x, z, -0.091))
  }
  for (const [x, z] of [
    [-4, stream(-4) + 0.88],
    [5.56, stream(5.56) - 0.93],
    [-7.23, stream(-7.23) - 1.1],
    [8.7, stream(8.7) + 0.62],
  ]) {
    for (let j = 0; j < 10; j++) {
      const q = v(x + rand(-0.492, 0.492), waterY + 0.022 + rand(0, 0.009), z + rand(-0.384, 0.384))
      const r = rand(0.068, 0.201),
        c = pick([0x728b31, 0x68a348, 0x648333])
      for (let k = 0; k < 9; k++)
        g.tri(q, plus(q, polar(k * 0.63 + j, r)), plus(q, polar(k * 0.63 + 0.629 + j, r)), c, M.Leaf, Y)
      if (j % 7 === 0) daisy(g, plus(q, Y, 0.028), 0.129, 0xffcaca, 0.138, j)
    }
  }
}
function reeds(g: Geo, p: V) {
  let c = pick([0x737b28, 0x698226, 0x859534])
  for (let j = 0; j < 14; j++) {
    const a = rand(0, tau),
      S = plus(p, polar(a, 0.088)),
      T = plus(S, polar(a, rand(0.063, 0.286), rand(0.31, 0.813)))
    const n = polar(a + 1.57, 0.032)
    g.tri(plus(S, n), plus(S, n, -1), T, [tint(c, 0.49), c, tint(c, 1.29)], M.Blade)
    if (j === 0 && rand() < 0.47) {
      const q = plus(T, Y, 0.196)
      g.rod(S, q, 0.011, 0.009, c, 4, M.Leaf)
      g.rod(plus(q, Y, -0.17), q, 0.035, 0.025, 0x6d401e, 6, M.Matte)
    }
  }
}
export function fern(g: Geo, p: V, r: number) {
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4 + rand(-0.19, 0.19),
      c = pick([0x729c31, 0x88a72f, 0x4f862d, 0x557d2c])
    const at = (t: number) => plus(p, polar(a, t * r * 0.87, r * (0.88 * t - 0.651 * t * t)))
    for (let j = 0; j < 8; j++) {
      const f = j / 8,
        A = at(f),
        B = at(f + 0.136)
      const s = polar(a + 1.57, r * 0.012)
      g.quad(plus(A, s), plus(A, s, -1), plus(B, s, -1), plus(B, s), c, M.Leaf, Y)
      if (j === 0) continue
      for (const sign of [-1, 1]) {
        const q = plus(A, polar(a + sign * 0.887, r * (0.274 - f * 0.185), 0.044))
        g.tri(A, B, q, [c, c, tint(c, 1.28)], M.Leaf, Y)
      }
    }
  }
}
function flowers(g: Geo, p: V, r: number, c: number, spike: boolean) {
  const a = rand(0, tau),
    tip = plus(p, polar(a, 0.066, r))
  const n = polar(a + 1.57, 0.009)
  g.quad(plus(p, n), plus(p, n, -1), plus(tip, n, -1), plus(tip, n), 0x547629, M.Leaf, Y)
  for (let i = 0; i < 3; i++) {
    const q = mid(p, tip, i * 0.156)
    const d = plus(q, polar(a + i * 2.4, r * 0.326, r * 0.23))
    g.tri(q, d, plus(mid(q, d), polar(a + i * 2.4 + 1.57, 0.057, 0.036)), 0x6b9438, M.Leaf, Y)
  }
  if (spike) {
    for (let i = 0; i < 6; i++) {
      const q = plus(mid(p, tip, 1 - 0.061 * i), polar(a + i * 2.4, 0.031))
      const R = 0.026 + i * 0.004
      g.oval(q, R, R * 1.32, R, tint(c, 1.15 - i * 0.045), M.Leaf)
    }
  } else daisy(g, tip, rand(0.042, 0.094), c, rand(0, 1.248), a)
}
export function wildflowers(g: Geo) {
  for (let i = 0; i < 379; i++) {
    const x = rand(-14.5, 14),
      z = rand(-7.4, 15.3)
    if (occupied(x, z) || bank(x, z) < 0.254 || trail(x, z) < 0.21) continue
    if (i % 4 === 0) {
      fern(g, ground(x, z), rand(0.32, 0.91))
      continue
    }
    const spike = rand() < 0.22,
      c = spike
        ? pick([0x9876e9, 0xb490ef, 0xe98ba4, 0xf6b2ca])
        : pick([0xffefca, 0xfff0cb, 0xffbb23, 0xff9e22, 0xe6532e, 0xf09466, 0xffe59e])
    for (let j = 0; j < rand(7, 19); j++) {
      const X = x + rand(-0.61, 0.61),
        Z = z + rand(-0.37, 0.37)
      if (occupied(X, Z) || trail(X, Z) < 0.083 || bank(X, Z) < 0.138) continue
      flowers(
        g,
        ground(X, Z, -0.015),
        spike ? rand(0.39, 0.858) : rand(0.195, 0.464),
        tint(c, rand(0.87, 1.19)),
        spike,
      )
    }
  }
}
export function grass(g: Geo, count: number) {
  for (let i = 0; i < count; i++) {
    const x = rand(-17, 17),
      z = rand(-11, 17),
      d = bank(x, z)
    if (occupied(x, z, 0.026) || d < 0.116) continue
    const t = trail(x, z)
    if (t < rand(-0.056, 0.23)) continue
    const n = noise(x * 1.27 + 5, z * 1.27),
      m = noise(x * 0.39, z * 0.39)
    if (n < 0.236 || m < 0.172) continue
    const h = (0.068 + 0.254 * n * n + 0.107 * m) * rand(0.62, 1.19) * clamp(t * 3 + 0.343, 0.25, 1)
    const a = rand(0, tau),
      c = mix(0x46752b, 0xcace42, n * 0.47 + m * 0.45),
      P = ground(x, z, -0.032)
    for (let j = 0; j < 4; j++) {
      const A = a + j * 2.367,
        b = plus(P, polar(A, rand(0.02, 0.132))),
        l = rand(0.63, 1.16)
      const w = polar(A + 1.57, rand(0.011, 0.027)),
        p = plus(b, polar(A, h * rand(0.103, 0.627), h * l))
      g.tri(
        plus(b, w),
        plus(b, w, -1),
        p,
        [tint(c, 0.48), tint(c, 0.64), tint(c, l * 0.45 + 0.74)],
        M.Blade,
        polar(A, 0.49, 0.87),
      )
    }
  }
}
