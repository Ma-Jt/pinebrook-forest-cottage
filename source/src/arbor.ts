import { Geo, M, v, plus, Y, mid, tint, rand, pick, tau, polar } from './geometry'
import {
  tim,
  oak,
  edge,
  dark,
  iron,
  brass,
  slate,
  arch,
  pot,
  sprig,
  planter,
  watering,
  railing,
  roofCap,
  shale,
  leaf,
  daisy,
} from './details'
import { arbor, lights } from './site'
export const floor = 0.195,
  top = floor + 0.836
const W = 2.041,
  D = 1.588,
  head = 2.703
export const tableLegs = [-1.09, 1.09]
export const deckPosts = [-W, W].flatMap((x) => [-D, D].map((z) => v(x, floor, z)))
export function buildArbor(g: Geo, glass: Geo) {
  g.local(arbor, 0, () => {
    g.box(0, 0.034, 0, 4.624, 0.231, 3.824, 0x76624e, M.Matte)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 7; j++) {
        const w = 4.68 / 8,
          d = 3.87 / 7
        g.box(
          (i - 3.5) * w,
          floor - 0.05,
          (j - 3) * d,
          w - 0.008,
          0.1,
          d - 0.009,
          tint(pick(slate), 1.18),
          M.Matte,
        )
      }
    g.box(0, 0.059, 2.079, 2.376, 0.118, 0.331, 0xb8a083, M.Matte)
    for (const p of deckPosts) {
      const { x, z } = p,
        a = Math.sign(x),
        b = Math.sign(z)
      g.box(x, floor + 0.128, z, 0.344, 0.256, 0.344, 0x9d8d75, M.Matte)
      g.box(x, floor + 0.266, z, 0.384, 0.076, 0.384, 0xbdac92, M.Matte)
      g.box(x, (floor + 0.297 + head) / 2, z, 0.189, head - floor - 0.297, 0.189, tim)
      for (const y of [floor + 0.348, head - 0.231, head - 0.112])
        g.box(x, y, z, 0.23, 0.079, 0.23, y < head - 0.32 ? iron : oak)
      g.beam(v(x, head - 0.714, z), v(x - 0.669 * a, head, z), 0.132, 0.144, oak)
      g.beam(v(x, head - 0.714, z), v(x, head, z - 0.66 * b), 0.132, 0.144, oak)
      for (let y of [head - 0.55, head - 0.086]) {
        g.cyl(x, y, z, 0.134, 0.134, 0.03, 0x523423, 8)
      }
    }
    for (const a of [-1, 1]) {
      g.box(0, head, a * D, 4.786, 0.215, 0.213, tim)
      g.box(a * W, head, 0, 0.219, 0.21, 3.867, tim)
      g.box(0, head + 0.11, a * D, 4.635, 0.048, 0.243, edge)
      g.box(a * W, head + 0.11, 0, 0.249, 0.048, 3.816, edge)
      // A centre standard splits each side rail, ends land on the two main columns.
      const end = v(a * W, floor, 0)
      g.box(end.x, floor + 0.413, end.z, 0.138, 0.826, 0.138, tim)
      g.box(end.x, floor + 0.84, end.z, 0.163, 0.079, 0.161, oak)
      for (const sign of [-1, 1]) railing(g, end, v(a * W, floor, sign * D), 0.762)
    }
    for (const x of [-0.676, 0.676]) g.box(x, floor + 0.414, -D, 0.133, 0.828, 0.133, tim)
    for (let i = 0; i < 3; i++) {
      const xs = [-W, -0.676, 0.676, W]
      railing(g, v(xs[i], floor, -D), v(xs[i + 1], floor, -D), 0.771)
    }
    const peak = 4.354,
      H = 2.679
    // Hipped timber roof, courses follow the decreasing width of the hips.
    const corner = (a: number, b: number, k: number) =>
      v(a * (0.629 + 1.985 * k), peak + (H - peak) * k, b * 2.171 * k)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const p = corner(a, b, 0),
          q = corner(a, b, 1)
        g.beam(plus(p, Y, -0.102), plus(q, Y, -0.102), 0.147, 0.177, tim)
        roofCap(g, plus(p, Y, 0.13), plus(q, Y, 0.13), 0.115, shale)
      }
    for (const a of [-1, 1]) {
      for (let side of [false, true]) {
        const left = (k: number) => (side ? corner(a, -1, k) : corner(-1, a, k))
        const right = (k: number) => (side ? corner(a, 1, k) : corner(1, a, k))
        const l = left(1),
          r = right(1)
        g.quad(left(0), right(0), r, l, dark)
        g.beam(plus(l, Y, -0.024), plus(r, Y, -0.024), 0.129, 0.186, postColor)
        g.beam(plus(l, Y, 0.013), plus(r, Y, 0.013), 0.148, 0.039, oak)
        for (let i = 0; i < 9; i++) {
          const p = left(i / 9),
            q = right(i / 9),
            u = left((i + 1) / 9),
            w = right((i + 1) / 9),
            n = Math.ceil(u.distanceTo(w) / 0.314)
          for (let j = 0; j < n; j++) {
            const A = mid(p, q, j / n),
              B = mid(p, q, (j + 1) / n),
              C = mid(u, w, (j + 1) / n),
              F = mid(u, w, j / n)
            const c = pick(shale),
              dy = rand(0.119, 0.139)
            g.quad(plus(A, Y, 0.048), plus(B, Y, 0.048), plus(C, Y, dy), plus(F, Y, dy), c, M.Tile)
            g.quad(plus(C, Y, dy), plus(F, Y, dy), F, C, tint(c, 0.58), M.Tile)
          }
        }
        for (let i = 1; i < 9; i++) {
          const q = mid(l, r, i / 9)
          const p = side ? v(a * 0.629, peak, 0) : v(q.x * 0.24, peak, 0)
          g.beam(plus(p, Y, -0.044), plus(q, Y, -0.089), 0.084, 0.127, oak)
        }
      }
      g.beam(v(a * 0.629, head, 0), v(a * 0.629, peak, 0), 0.129, 0.138, tim)
      g.box(a * 0.629, head, 0, 0.123, 0.18, D * 2, tim)
    }
    roofCap(g, v(-0.717, peak + 0.139, 0), v(0.717, peak + 0.139, 0), 0.131, shale)
    for (const s of [-1, 1])
      g.local(v(s * 2.79, 0, 0.126), Math.PI / 2, () => planter(g, 0, 0, 0, 2.398, 0.382, 0.373))
    table(g, glass)
  })
  nursery(g)
}
const postColor = 0x4a2f24
function table(g: Geo, glass: Geo) {
  const leg = (x: number, z: number, h: number, w: number) => g.box(x, floor + h * 0.5, z, w, h, w, tim)
  for (const x of tableLegs) {
    for (const sign of [-1, 1]) {
      leg(x, sign * 0.322, 0.757, 0.105)
      leg(x, sign * 0.833, 0.424, 0.105)
      g.box(x, floor + 0.346, sign * 0.833, 0.13, 0.106, 0.429, oak)
    }
    g.box(x, floor + 0.209, 0, 0.106, 0.091, 0.723, oak)
  }
  for (const s of [-1, 1]) {
    g.box(0, top - 0.136, s * 0.332, 2.467, 0.157, 0.091, tim)
    g.box(0, floor + 0.239, s * 0.833, 2.314, 0.073, 0.066, tim)
    for (let i of [-1, 1])
      g.box(0, floor + 0.428, s * 0.833 + i * 0.109, 2.763, 0.081, 0.211, i < 0 ? oak : 0xb57543)
  }
  for (let i = -2; i < 3; i++)
    g.box(0, top - 0.046, 0.191 * i, 2.778, 0.092, 0.185, tint(oak, rand(0.92, 1.17)))
  const y = top + 0.009
  // Woven linen runner, rolled over both edges.
  g.box(0.013, y - 0.004, 0, 1.369, 0.011, 0.981, 0xefe1b6, M.Canvas)
  for (const a of [-1, 1]) {
    for (let i = 0; i < 28; i++) {
      const p = (j: number, t: number) =>
        v(
          0.013 + 1.369 * (j / 28 - 0.5),
          y - (0.285 + 0.008 * Math.sin(j * 2.4)) * t,
          a * (0.489 + t * (0.051 + 0.014 * Math.cos(j * 1.4))),
        )
      g.quad(p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1), 0xf1ddb3, M.Canvas)
      const b = p(i, 1)
      g.rod(b, plus(b, Y, -0.041), 0.006, 0.003, 0xd7c694, 3, M.Matte, false)
    }
    for (const n of [0.533, 0.58]) {
      g.box(0.013 + n * a, y + 0.003, 0, 0.022, 0.002, 0.98, 0xa14f35, M.Matte)
      for (const b of [-1, 1])
        g.beam(
          v(0.013 + n * a, y, 0.493 * b),
          v(0.013 + n * a, y - 0.276, 0.553 * b),
          0.018,
          0.007,
          0x9c452e,
          M.Matte,
        )
    }
  }
  oilLamp(g, glass, 0.057, y, 0.103)
  const ivory = 0xffefd2,
    blue = 0x4e8681
  function cup(x: number, z: number, sign: number) {
    const yy = Math.abs(x) < 0.69 ? y : top
    g.cyl(x, yy, z, 0.093, 0.108, 0.017, ivory, 14, M.Matte)
    g.cyl(x, yy + 0.017, z, 0.048, 0.065, 0.092, ivory, 12, M.Matte)
    g.cyl(x, yy + 0.106, z, 0.054, 0.054, 0.005, 0x7d3b21, 12, M.Matte)
    g.cyl(x, yy + 0.089, z, 0.064, 0.066, 0.009, blue, 12, M.Matte)
    arch(
      g,
      x + sign * 0.062,
      yy + 0.065,
      z,
      0.029,
      ivory,
      M.Matte,
      sign > 0 ? -1.71 : 1.42,
      sign > 0 ? 1.71 : 4.86,
      0.013,
      7,
      0.011,
    )
  }
  cup(-0.422, 0.243, -1)
  cup(0.46, -0.339, 1)
  cup(-0.873, -0.306, -1)
  cup(0.795, 0.296, 1)
  // Glazed teapot
  g.local(v(-0.386, y, -0.128), 0, () => {
    g.oval(v(0, 0.129, 0), 0.155, 0.122, 0.14, ivory, M.Matte, true)
    g.cyl(0, 0, 0, 0.089, 0.094, 0.042, blue, 16, M.Matte)
    g.cyl(0, 0.211, 0, 0.109, 0.073, 0.049, blue, 16, M.Matte)
    g.oval(v(0, 0.273, 0), 0.029, 0.028, 0.031, brass, M.Metal)
    g.rod(v(-0.109, 0.103, 0), v(-0.226, 0.177, 0), 0.049, 0.025, ivory, 12, M.Matte)
    g.rod(v(-0.226, 0.177, 0), v(-0.258, 0.254, 0), 0.025, 0.036, ivory, 12, M.Matte)
    arch(g, 0.126, 0.134, 0, 0.098, blue, M.Matte, -1.943, 1.85, 0.026, 11, 0.026)
  })
  g.cyl(0.454, y, -0.004, 0.103, 0.204, 0.091, 0xe1b673, 12, M.Matte)
  for (let i = 0; i < 6; i++) {
    const p = plus(v(0.454, y + 0.133, -0.004), polar(i * 2.513, i === 5 ? 0 : 0.117, i === 5 ? 0.075 : 0))
    g.oval(p, 0.075, 0.073, 0.073, [0xe54521, 0x8ca531, 0xe29020][i % 3], M.Matte, true)
    g.rod(plus(p, Y, 0.058), plus(p, v(0.016, 0.095, 0)), 0.005, 0.005, 0x472e1c, 5)
    leaf(g, plus(p, Y, 0.077), plus(p, v(-0.052, 0.093, 0.036)), 0.025, 0x628425, 0.019)
  }
  g.oval(v(1.018, top + 0.123, -0.062), 0.118, 0.152, 0.112, blue, M.Metal, true)
  g.cyl(1.018, top, -0.062, 0.073, 0.078, 0.041, blue, 12, M.Metal)
  g.cyl(1.018, top + 0.203, -0.062, 0.069, 0.061, 0.118, blue, 12, M.Metal)
  g.cyl(1.018, top + 0.301, -0.062, 0.07, 0.07, 0.019, brass, 12, M.Metal)
  for (let i = 0; i < 12; i++) {
    const p = v(1.018, top + 0.281, -0.062),
      q = plus(p, polar(2.4 * i, rand(0.04, 0.192), rand(0.173, 0.397)))
    g.rod(p, q, 0.006, 0.004, 0x5f7829, 4, M.Leaf, false)
    daisy(g, q, rand(0.052, 0.091), pick([ivory, 0xffcd3f, 0xe8815e, 0xa696df]), rand(0.41, 1.63), i * 2.4)
    leaf(g, mid(p, q), plus(mid(p, q), polar(i * 2.4, 0.137, 0.036)), 0.032, 0x597d37, 0.022)
  }
}
function oilLamp(g: Geo, glass: Geo, x: number, y: number, z: number) {
  g.local(v(x, y, z), 0, () => {
    const band = (h: number, r: number, R: number, d: number, c: number) =>
      g.cyl(0, h, 0, r, R, d, c, 18, M.Metal)
    band(0, 0.142, 0.148, 0.033, iron)
    band(0.028, 0.144, 0.106, 0.066, 0x80562b)
    band(0.076, 0.122, 0.109, 0.024, brass)
    band(0.098, 0.063, 0.041, 0.058, iron)
    band(0.148, 0.042, 0.055, 0.012, brass)
    band(0.157, 0.017, 0.014, 0.027, dark)
    g.oval(v(0, 0.226, 0), 0.039, 0.061, 0.037, 0xffae21, M.Flame, true)
    g.rod(v(0, 0.237, 0), v(0.013, 0.326, 0), 0.033, 0, 0xffd573, 9, M.Flame)
    for (const a of [-1, 1]) {
      g.pipe(
        [v(a * 0.091, 0.075, 0), v(a * 0.15, 0.141, 0), v(a * 0.139, 0.365, 0), v(a * 0.071, 0.419, 0)],
        0.013,
        iron,
        7,
      )
      g.rod(v(a * 0.133, 0.363, -0.025), v(a * 0.133, 0.363, 0.025), 0.021, 0.021, brass, 8, M.Metal)
    }
    band(0.37, 0.137, 0.087, 0.048, iron)
    band(0.411, 0.089, 0.079, 0.052, 0x4a493b)
    band(0.457, 0.091, 0.045, 0.034, brass)
    band(0.487, 0.041, 0.038, 0.016, iron)
    arch(g, 0, 0.38, 0, 0.146, iron, M.Metal, -0.16, Math.PI + 0.16, 0.011, 20, 0.012)
    g.box(0, 0.526, 0, 0.089, 0.021, 0.018, tim)
    for (let i = 0; i < 10; i++) {
      const p = polar((i * tau) / 10, 0.084, 0.441)
      g.oval(p, 0.009, 0.014, 0.009, iron, M.Metal)
    }
    const p = g.world(v())
    glass.local(p, 0, () => {
      for (const [h, r, R, d] of [
        [0.096, 0.078, 0.115, 0.076],
        [0.172, 0.115, 0.114, 0.05],
        [0.222, 0.114, 0.076, 0.092],
        [0.314, 0.076, 0.081, 0.064],
      ])
        glass.cyl(0, h, 0, r, R, d, 0xffdd99, 24, M.Glint, false)
    })
    lights.oil = g.world(v(0, 0.244, 0))
    lights.glows.push({ p: lights.oil, size: 1.623, power: 0.84, group: 'oil' })
  })
}
function nursery(g: Geo) {
  g.local(v(5.623, 0, -4.543), -0.11, () => {
    for (const s of [-1, 1])
      for (const b of [-1, 1]) g.box(s * 1.047, 0.436, b * 0.294, 0.087, 0.872, 0.086, tim)
    for (const y of [0.239, 0.865])
      for (let i = -2; i <= 2; i++) g.box(0, y, i * 0.158, 2.416, 0.058, 0.152, oak)
    for (const x of [-1.074, 1.074]) g.box(x, 1.192, -0.323, 0.071, 0.604, 0.074, tim)
    for (const y of [1.142, 1.354]) g.box(0, y, -0.326, 2.268, 0.146, 0.052, oak)
    for (let i = 0; i < 4; i++) {
      const x = -0.976 + i * 0.357
      pot(g, x, 0.896, 0, 0.152, 0.216)
      sprig(g, v(x, 1.113, 0), 0.154)
      pot(g, x, 0.268, 0.063, 0.141, 0.24)
    }
    for (let i = 0; i < 3; i++) {
      const x = 0.437 + i * 0.243
      g.box(x, 1.042, -0.181, 0.204, 0.29, 0.072, 0xe5cea1, M.Matte)
      g.box(x, 1.151, -0.143, 0.201, 0.051, 0.006, i === 0 ? 0x718331 : 0xa94f24, M.Matte)
      g.oval(v(x, 1.016, -0.131), 0.054, 0.056, 0.014, [0xc27622, 0x87ac3a, 0xc04528][i])
    }
    watering(g, 0.593, 0.893, 0.16)
    for (const s of [-1, 1]) {
      const x = s * 1.388,
        p = v(x, 0.211, 0.28)
      g.rod(p, v(x - s * 0.39, 1.812, -0.263), 0.027, 0.028, edge, 8)
      if (s === 1) {
        g.box(x, 0.208, 0.28, 0.54, 0.054, 0.068, iron, M.Metal)
        for (let j = -3; j <= 3; j++)
          g.rod(v(x + 0.079 * j, 0.205, 0.28), v(x + 0.079 * j, 0, 0.34), 0.015, 0.012, iron, 5, M.Metal)
      } else {
        g.box(x, 0.192, 0.296, 0.234, 0.235, 0.038, 0x566058, M.Metal)
        g.tri(v(x - 0.117, 0.086, 0.31), v(x + 0.117, 0.086, 0.31), v(x, 0, 0.342), 0x566058, M.Metal)
        g.box(x - s * 0.39, 1.812, -0.263, 0.243, 0.059, 0.061, tim)
      }
    }
  })
}
