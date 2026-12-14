import { Geo, M, V, v, plus, Y, tint, pick, rand, polar, tau } from './geometry'
import { lights } from './site'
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
  barrel,
  watering,
  firewood,
  railing,
  tiles,
  roofCap,
  clay,
  leaf,
} from './details'
const stucco = 0xffe3b5,
  white = 0xf6dbad,
  post = 0x572f20
const slope = 1.18,
  ridge = 7.22,
  roofHeight = (z: number) => ridge - z * slope
function base(g: Geo, l: number, w: number, z: number) {
  g.box(0, 0.31, z, l + 0.056, 0.76, w + 0.056, 0x625245, M.Matte)
  for (const s of [-1, 1]) {
    for (const a of [0, Math.PI / 2])
      g.local(v(0, 0, z), s === 1 ? a : Math.PI + a, () => {
        const W = a ? w : l,
          D = a ? l : w
        for (let i = 0; i < 3; i++) {
          for (let x = -W / 2 - 0.064; x < W / 2; ) {
            const L = Math.min(rand(0.39, 0.79), W / 2 + 0.07 - x)
            g.box(
              x + L / 2,
              0.094 + 0.222 * i,
              D / 2 + 0.012,
              L - 0.012,
              0.213,
              rand(0.125, 0.19),
              pick(slate),
              M.Matte,
            )
            x += L
          }
        }
      })
  }
  g.box(0, 0.71, z, l + 0.19, 0.16, w + 0.19, post)
}
function wall(g: Geo, l: number, h = 2.98, opening = false) {
  if (opening) {
    const half = 0.853,
      bottom = 1.363,
      top = 2.901,
      width = l * 0.5 - half
    for (const side of [-1, 1])
      g.box(side * (half + width / 2), 0.75 + h / 2, -0.087, width, h, 0.174, stucco, M.Plaster)
    g.box(0, (0.75 + bottom) * 0.5, -0.087, half * 2, bottom - 0.75, 0.174, stucco, M.Plaster)
    g.box(0, (0.75 + h + top) * 0.5, -0.087, half * 2, 0.75 + h - top, 0.174, stucco, M.Plaster)
  } else g.box(0, 0.75 + h / 2, -0.087, l, h, 0.174, stucco, M.Plaster)
  g.box(0, 0.88, 0, l, 0.105, 0.116, tim)
  for (const s of [-1, 1]) g.box(s * (l / 2 - 0.05), 0.65 + h / 2, 0, 0.164, h + 0.15, 0.16, post)
  g.box(0, 0.68 + h, 0, l + 0.14, 0.189, 0.176, post)
}
function lightHalo(g: Geo, p: V, size: number, power: number) {
  lights.glows.push({ p: g.world(p), size, group: 'home', power })
}
function sconce(g: Geo, x: number, y: number, z: number) {
  g.box(x, y + 0.15, z + 0.04, 0.106, 0.36, 0.073, iron, M.Metal)
  g.box(x, y + 0.31, z + 0.153, 0.045, 0.045, 0.273, iron, M.Metal)
  g.cyl(x, y - 0.144, z + 0.233, 0.106, 0.135, 0.268, 0xffda77, 6, M.Sconce)
  g.cyl(x, y + 0.12, z + 0.233, 0.185, 0.058, 0.122, iron, 6, M.Metal)
  g.cyl(x, y - 0.18, z + 0.233, 0.082, 0.147, 0.066, iron, 6, M.Metal)
  g.cyl(x, y + 0.236, z + 0.233, 0.023, 0.023, 0.076, brass, 6, M.Metal)
  for (let i = 0; i < 6; i++) {
    const p = v(x, y, z + 0.233)
    g.rod(
      plus(p, polar((i * tau) / 6, 0.109, -0.126)),
      plus(p, polar((i * tau) / 6, 0.141, 0.123)),
      0.009,
      0.009,
      iron,
      4,
      M.Metal,
    )
  }
  lightHalo(g, v(x, y, z + 0.24), 1.68, 0.83)
  lights.points.push(g.world(v(x, y, z + 0.375)))
}
function windowPane(
  g: Geo,
  x: number,
  y: number,
  w: number,
  h: number,
  curve = false,
  boxes = false,
  shutter = false,
  clear = false,
) {
  g.local(v(x, y, 0), 0, () => {
    const r = w / 2
    if (clear) {
      for (const s of [-1, 1]) g.box(s * (r + 0.033), h * 0.5, 0.037, 0.076, h + 0.134, 0.162, dark)
      for (const H of [0, h]) g.box(0, H, 0.037, w + 0.11, 0.074, 0.162, dark)
    } else {
      g.box(0, h * 0.5, 0.041, w + 0.194, h + 0.17, 0.117, dark)
      g.box(0, h * 0.5, 0.108, w, h, 0.028, 0xffa239, M.Glass)
    }
    // Inner drapes, transom and carved mullions.
    for (const side of [-1, 1]) {
      g.box(side * (r + 0.015), h / 2, 0.149, 0.089, h + 0.15, 0.101, tim)
      g.box(side * (r - 0.052), h / 2, 0.16, 0.026, h + 0.042, 0.038, edge)
      for (let i = 0; i < 3; i++) {
        const x0 = side * (r - 0.046 - i * 0.038),
          x1 = side * (r - 0.06 - i * 0.021)
        g.beam(
          v(x0, h - 0.026, 0.131),
          v(x1, h * 0.31, 0.131),
          0.017,
          0.039,
          i % 2 ? 0xe3904c : 0xf3b966,
          M.Room,
        )
      }
      if (shutter) {
        const p = side * (r + w * 0.149 + 0.124)
        g.box(p, h * 0.5, 0.101, w * 0.295, h + 0.055, 0.076, 0x2d5345)
        for (let i = 0; i < 9; i++)
          g.box(p, (h * (i + 0.5)) / 9, 0.147, w * 0.244, h * 0.082, 0.025, i % 2 ? 0x426856 : 0x4d755f)
        for (let j of [0.12, 0.86]) g.box(p, h * j, 0.169, w * 0.296, 0.061, 0.032, 0x2e4437)
      }
    }
    for (const H of [0, h]) g.box(0, H, 0.142, w + 0.168, 0.081, 0.106, tim)
    const div = w > 1.35 ? 4 : 2
    for (let i = 1; i < div; i++)
      g.box(-r + (w * i) / div, h * 0.5, 0.159, 0.046, h, 0.049, i === div / 2 ? tim : oak)
    for (const j of h > 1.24 ? [0.342, 0.678] : [0.54]) g.box(0, h * j, 0.159, w, 0.045, 0.054, oak)
    if (curve) {
      const q = v(0, h, 0.11)
      for (let i = 0; i < 16; i++) {
        const pt = (i: number) =>
          v(r * Math.cos((i * Math.PI) / 16), h + r * Math.sin((i * Math.PI) / 16), 0.11)
        g.tri(q, pt(i), pt(i + 1), 0xffc259, M.Glass)
      }
      arch(g, 0, h, 0.147, r + 0.006, tim, M.Wood, 0, Math.PI, 0.138, 16, 0.112)
      for (let i = 1; i < 4; i++)
        g.beam(
          v(0, h, 0.143),
          v(r * Math.cos((i * Math.PI) / 4), h + r * Math.sin((i * Math.PI) / 4), 0.143),
          0.034,
          0.045,
          oak,
        )
    } else g.box(0, h + 0.116, 0.149, w + 0.316, 0.083, 0.235, post)
    g.box(0, -0.089, 0.128, w + 0.326, 0.141, 0.344, oak)
    g.box(0, -0.036, 0.221, w + 0.352, 0.045, 0.213, edge)
    if (boxes) {
      for (const s of [-1, 1]) g.box(s * w * 0.358, -0.363, 0.234, 0.091, 0.176, 0.354, post)
      planter(g, 0, -0.343, 0.322, w + 0.216, 0.335, 0.245)
    }
    lightHalo(g, v(0, h * 0.51, 0.187), w * 2.46, 0.4)
  })
}
function door(g: Geo) {
  g.local(v(1.18, 0.588, 2.704), 0, () => {
    g.box(0, 1.169, 0.044, 1.316, 2.369, 0.15, dark)
    for (let i = 0; i < 7; i++)
      g.box((i - 3) * 0.154, 1.148, 0.116, 0.148, 2.298, 0.073, tint(0x7b4325, rand(0.89, 1.16)))
    for (const s of [-1, 1]) {
      g.box(s * 0.626, 1.148, 0.161, 0.128, 2.34, 0.159, post)
      g.box(s * 0.619, 2.25, 0.196, 0.171, 0.163, 0.215, oak)
    }
    g.box(0, 2.333, 0.154, 1.498, 0.149, 0.238, oak)
    for (const h of [0.128, 0.881, 2.19]) g.box(0, h, 0.161, 1.108, 0.118, 0.045, tim)
    g.box(0, 1.558, 0.17, 0.82, 0.95, 0.05, dark)
    g.box(0, 1.558, 0.199, 0.736, 0.868, 0.023, 0xffb854, M.Glass)
    for (const a of [-1, 1]) {
      g.box(0, 1.558 + a * 0.146, 0.223, 0.782, 0.039, 0.035, oak)
      g.box(a * 0.124, 1.554, 0.222, 0.036, 0.88, 0.035, oak)
      g.box(-0.39, 1.105 + a * 0.846, 0.201, 0.292, 0.058, 0.034, iron, M.Metal)
    }
    g.box(0.417, 1.014, 0.197, 0.121, 0.268, 0.056, iron, M.Metal)
    g.oval(v(0.426, 1.044, 0.258), 0.058, 0.061, 0.058, brass, M.Metal, true)
    lightHalo(g, v(0, 1.56, 0.245), 1.48, 0.49)
  })
}
function porch(g: Geo) {
  const z = 3.945,
    y = 0.59
  g.box(2.048, 0.199, 3.378, 3.684, 0.446, 1.424, 0x746153, M.Matte)
  for (let i = 0; i < 7; i++)
    g.box(2.048, 0.545, 2.807 + i * 0.204, 3.837, 0.09, 0.197, tint(oak, rand(0.83, 1.06)))
  g.box(2.048, 0.414, 4.033, 3.816, 0.193, 0.126, tim)
  for (const x of [0.295, 2.059, 3.739]) {
    const p = v(x, y, z)
    g.box(x, 1.846, z, 0.162, 2.551, 0.162, post)
    g.box(x, 0.708, z, 0.209, 0.244, 0.209, oak)
    g.box(x, 2.95, z, 0.231, 0.194, 0.23, oak)
    for (const d of [-1, 1]) {
      if (x + d < 0.13 || x + d > 3.92) continue
      g.beam(plus(p, Y, 1.945), v(x + d * 0.535, 3.074, z), 0.103, 0.109, tim)
    }
    g.beam(plus(p, Y, 2.044), v(x, 3.291, z - 0.541), 0.105, 0.106, tim)
  }
  g.box(2.005, 3.063, z, 3.936, 0.192, 0.214, post)
  railing(g, v(2.059, y, z), v(3.739, y, z))
  railing(g, v(3.739, y, z), v(3.739, y, 2.704))
  for (let i = 0; i < 3; i++) {
    let top = 0.148 * (i + 1)
    g.box(1.172, top / 2, 4.862 - 0.312 * i, 1.588, top, 0.32, 0x867361, M.Matte)
    g.box(1.172, top - 0.035, 4.834 - 0.312 * i, 1.675, 0.081, 0.364, 0xc1a486, M.Matte)
  }
  for (let i = 0; i < 10; i++)
    g.beam(v(0.118 + i * 0.421, 3.637, 2.626), v(0.118 + i * 0.421, 3.08, 4.346), 0.081, 0.128, oak)
  tiles(g, v(-0.029, 3.762, 2.617), v(4.056, 0, 0), v(0, -0.573, 1.755), 13, 5, clay)
  g.box(1.998, 3.092, 4.363, 4.159, 0.156, 0.115, post)
  sconce(g, 2.143, 2.339, 2.746)
  sconce(g, 0.294, 2.348, 4.026)
  pot(g, 3.282, 0.59, 3.307, 0.265, 0.415)
  sprig(g, v(3.282, 1.005, 3.307), 0.387, 0x5d842d, 0xf8c342)
  pot(g, 2.328, 0, 4.422, 0.227, 0.38, 0x9c4e36)
  sprig(g, v(2.328, 0.38, 4.422), 0.293, 0x718933, 0xf55143)
  pot(g, 2.771, 0, 4.347, 0.157, 0.251)
  sprig(g, v(2.771, 0.251, 4.347), 0.213, 0x73983d, 0xffd382)
}
// A cross gable intersects the roof along two sloping valleys.
function gable(g: Geo, x: number, z: number, w: number, y: number, H: number, small = false) {
  const r = w / 2,
    k = (H - y) / r,
    over = small ? 0.168 : 0.263,
    R = r + over,
    F = z + (small ? 0.235 : 0.36)
  const back = (ridge - H) / slope - 0.074
  g.local(v(x, 0, z), 0, () => {
    g.tri(v(-r, y, 0), v(r, y, 0), v(0, H, 0), stucco, M.Plaster)
    for (const s of [-1, 1]) {
      const a = v(s * r, y, 0),
        b = v(0, H, 0),
        c = v(s * r, y, back + (H - y) / slope - z)
      g.tri(a, c, b, stucco, M.Plaster)
      g.tri(c, b, v(0, H, back - z), stucco, M.Plaster)
      g.beam(v(s * (r - 0.062), y, 0.101), v(0, H - 0.061, 0.101), 0.122, 0.146, post)
    }
    if (small) {
      const bottom = roofHeight(z) - 0.047
      g.box(0, (bottom + y) * 0.5, -0.08, w, y - bottom, 0.161, white, M.Plaster)
      g.box(0, bottom + 0.072, 0.038, w + 0.172, 0.132, 0.186, tim)
      for (const s of [-1, 1]) {
        g.tri(v(s * r, y, 0), v(s * r, bottom, 0), v(s * r, y, (ridge - y) / slope - z), white, M.Plaster)
        g.box(s * (r - 0.063), (bottom + y) * 0.5, 0.071, 0.143, y - bottom, 0.165, post)
      }
      windowPane(g, 0, bottom + 0.234, 0.99, 0.829, true)
    } else {
      wall(g, w, y - 0.733, true)
      windowPane(g, 0, 1.363, 1.706, 1.538, false, true, true, true)
      readingNook(g)
      windowPane(g, 0, 4.032, 1.014, 1.016, true, false, true)
      g.box(0, 6.012, 0.081, 0.138, H - 5.73, 0.16, tim)
      for (const s of [-1, 1]) {
        g.box(s * 1.13, 4.018, 0.083, 0.107, 0.864, 0.119, post)
        g.beam(v(s * 1.414, 3.573, 0.089), v(s * 0.984, 4.078, 0.089), 0.078, 0.104, tim)
        g.beam(v(s * (r - 0.066), 3.351, 0.067), v(s * (r - 0.49), 3.736, 0.067), 0.109, 0.103, tim)
        g.box(s * r, 2.144, -0.526, 0.16, 2.974, 1.067, stucco, M.Plaster)
        g.box(s * r, 3.695, -0.528, 0.19, 0.169, 1.14, post)
        g.box(s * r, 2.145, 0.022, 0.178, 3.092, 0.171, post)
      }
      g.box(0, 3.636, 0.149, w + 0.219, 0.186, 0.218, post)
      g.box(0, 3.771, 0.158, w + 0.256, 0.074, 0.239, oak)
      for (let i = -3; i <= 3; i++) g.box(i * 0.478, 3.494, 0.147, 0.144, 0.184, 0.29, tim)
    }
  })
  for (const s of [-1, 1]) {
    const A = v(x, H, back),
      B = v(x, H, F),
      D = v(s * R, -k * R, 0)
    // Ridge starts where the planes meet. At the valleys the main roof hides the excess.
    tiles(g, A, v(0, 0, F - back), D, small ? 6 : 12, small ? 5 : 10, clay)
    g.beam(B, plus(B, D), 0.162, 0.185, post)
    g.beam(plus(B, v(0, 0.056, 0.082)), plus(plus(B, D), v(0, 0.056, 0.082)), 0.057, 0.064, edge)
    const e = plus(B, D)
    const z0 = (ridge - e.y) / slope
    g.beam(e, v(e.x, e.y, z0 - 0.082), 0.151, 0.182, post)
    for (let zz = z0 + 0.12; zz < F - 0.052; zz += 0.473)
      g.beam(v(x + s * (r - 0.28), y + k * 0.28 - 0.109, zz), v(e.x, e.y - 0.111, zz), 0.109, 0.141, oak)
  }
  roofCap(g, v(x, H + 0.154, back), v(x, H + 0.154, F + 0.068), small ? 0.115 : 0.142)
}
function roof(g: Geo) {
  const length = 8.53
  for (const s of [-1, 1]) {
    const D = v(0, -3.226 * slope, 3.226 * s)
    tiles(g, v(-length / 2, ridge, 0), v(length, 0, 0), D, 24, 14, clay)
    for (const side of [-1, 1]) {
      const a = v(side * 4.22, ridge - 0.035, 0)
      g.beam(a, plus(a, D), 0.225, 0.226, post)
      g.beam(plus(a, v(side * 0.11, 0.016)), plus(plus(a, D), v(side * 0.11, 0.016)), 0.038, 0.066, edge)
      for (let j = 0; j < 4; j++) {
        const z = j * 0.89 * s
        g.box(side * 3.978, roofHeight(Math.abs(z)) - 0.204, z, 0.574, 0.183, 0.192, tim)
      }
    }
    const e = roofHeight(3.226)
    for (let i = 0; i <= 18; i++) {
      const x = -4.182 + 0.465 * i
      if (s === 1 && x > -3.69 && x < 0.44) continue
      g.beam(v(x, roofHeight(2.48) - 0.157, s * 2.48), v(x, e - 0.157, s * 3.266), 0.101, 0.16, tim)
    }
    const start = s === 1 ? 0.432 : -4.24
    g.box((start + 4.24) / 2, e - 0.094, s * 3.208, 4.24 - start, 0.184, 0.132, post)
    const corner = v(3.885, e - 0.116, s * 3.314)
    g.rod(v(start, corner.y, corner.z), v(4.262, corner.y, corner.z), 0.081, 0.081, 0x46504a, 9, M.Metal)
    // The front gutter drains to the porch, the back downpipe follows the wall.
    if (s === -1) {
      g.pipe(
        [corner, v(3.858, 2.998, -2.826), v(3.858, 0.289, -2.826), v(3.973, 0.158, -3.066)],
        0.062,
        0x48534a,
        8,
      )
      for (let i = 0; i < 3; i++) g.box(3.829, 0.63 + i, -2.806, 0.195, 0.048, 0.176, iron, M.Metal)
    } else {
      g.rod(corner, plus(corner, Y, -0.231), 0.074, 0.061, 0x46504a, 8, M.Metal)
      g.rod(v(-0.066, 3.051, 4.454), v(4.044, 3.051, 4.454), 0.061, 0.061, 0x46504a, 9, M.Metal)
      g.pipe(
        [v(3.877, 3.051, 4.454), v(3.877, 2.718, 4.014), v(3.877, 0.325, 4.014), v(3.965, 0.126, 4.274)],
        0.054,
        0x47524a,
        8,
      )
    }
  }
  roofCap(g, v(-4.345, ridge + 0.139, 0), v(4.336, ridge + 0.139, 0), 0.164)
  gable(g, -1.591, 3.684, 3.48, 3.686, 6.652)
  gable(g, 1.913, 2.563, 1.636, 5.556, 6.434, true)
  // Cap, flashing and alternating bonded chimney stones.
  g.local(v(-2.94, 0, -0.691), 0, () => {
    g.box(0, 7.18, 0, 0.916, 2.857, 0.914, 0x746557, M.Matte)
    for (let i = 0; i < 10; i++)
      for (let s of [-1, 1])
        for (let a of [0, Math.PI / 2]) {
          g.local(v(), a + (s < 0 ? Math.PI : 0), () => {
            const half = (i % 2 ? -0.128 : 0.082) * (a === 0 ? 1 : -1)
            for (const j of [-1, 1])
              g.box(
                (j * 0.486 + half) / 2,
                5.992 + i * 0.254,
                0.426,
                0.481 - j * half,
                0.235,
                rand(0.116, 0.162),
                pick(slate),
                M.Matte,
              )
          })
        }
    g.box(0, 8.479, 0, 1.076, 0.13, 1.091, 0x743b28, M.Matte)
    g.box(0, 8.639, 0, 1.158, 0.192, 1.169, 0xa14928, M.Tile)
    for (const x of [-0.244, 0.244]) {
      g.cyl(x, 8.705, 0, 0.207, 0.171, 0.384, 0x873d27, 10, M.Tile)
      g.cyl(x, 9.033, 0, 0.211, 0.204, 0.112, 0xab5735, 10, M.Tile)
      g.cyl(x, 9.144, 0, 0.151, 0.151, 0.003, 0x342620, 10, M.Matte)
    }
    lights.smoke = g.world(v(0.143, 9.112, 0))
  })
}
function ivy(g: Geo, x: number, z: number, h: number) {
  for (let i = 0; i < 7; i++) {
    let p = v(x + rand(-0.22, 0.22), 0.07, z)
    for (let j = 0; j < h / 0.143 - i * 1.5; j++) {
      const q = plus(p, v(rand(-0.079, 0.087), 0.147, rand(-0.034, 0.029)))
      g.rod(p, q, 0.015, 0.009, 0x695122, 4, M.Leaf, false)
      for (let k = 0; k < 3; k++)
        leaf(
          g,
          q,
          plus(q, v(rand(-0.206, 0.221), rand(-0.193, 0.063), rand(0.027, 0.11))),
          rand(0.05, 0.106),
          pick([0x7b8e28, 0x465f26, 0x596d24]),
          0.026,
          v(0, 0, 1),
        )
      p = q
    }
  }
}
// The main front window looks through real glazing into a shallow, furnished bay.
function readingNook(g: Geo) {
  g.box(0, 2.19, -0.916, 2.197, 2.25, 0.072, 0xffca84, M.Plaster)
  g.box(0, 1.198, -0.449, 2.216, 0.09, 0.92, oak)
  g.box(0, 3.101, -0.451, 2.239, 0.124, 0.93, tim)
  for (const d of [-1, 1]) {
    g.box(d * 1.071, 2.154, -0.444, 0.062, 1.906, 0.942, 0xe1ac71, M.Plaster)
    g.box(d * 0.756, 2.128, -0.093, 0.181, 1.655, 0.082, 0xdda463, M.Room)
    g.box(d * 0.706, 1.963, -0.062, 0.168, 0.062, 0.053, oak)
  }
  g.box(0, 1.499, -0.596, 2.06, 0.079, 0.523, tim)
  for (let j = 0; j < 5; j++) {
    const h = [0.228, 0.244, 0.174, 0.205, 0.23][j]
    const x = 0.292 + j * 0.063
    g.box(x, 1.54 + h * 0.5, -0.438, 0.06, h, 0.133, [0x663e25, 0x9a542a, 0x464c32, 0xb97832, 0x825130][j])
    g.box(x, 1.587, -0.371, 0.055, 0.019, 0.006, brass, M.Metal)
  }
  pot(g, -0.485, 1.539, -0.502, 0.127, 0.159, 0x987345)
  sprig(g, v(-0.485, 1.699, -0.502), 0.173, 0x597034)
  g.cyl(0.114, 2.603, -0.453, 0.012, 0.012, 0.453, iron, 8, M.Metal)
  g.cyl(0.114, 2.419, -0.453, 0.226, 0.092, 0.198, 0xffc877, 16, M.Room)
  g.cyl(0.114, 2.409, -0.453, 0.228, 0.223, 0.018, brass, 16, M.Metal)
  g.oval(v(0.114, 2.382, -0.453), 0.078, 0.087, 0.076, 0xffda8c, M.Sconce, true)
  lights.points.push(g.world(v(0.114, 2.308, -0.453)))
}
export function buildCottage(g: Geo, glass: Geo) {
  // This batch is in house-local space. Lights and smoke use the same parent transform.
  base(g, 7.51, 5.405, 0)
  g.local(v(-1.591, 0, 3.138), 0, () => base(g, 3.6, 1.133, 0))
  for (const s of [-1, 1]) {
    g.local(v(0, 0, s * 2.705), s === 1 ? 0 : Math.PI, () => {
      wall(g, 7.52)
      if (s === -1) {
        for (let x of [-2.39, 0, 2.39]) windowPane(g, x, 1.423, 1.19, 1.395, false, x !== 0)
        for (let x of [-1.22, 1.22]) g.box(x, 2.216, 0.031, 0.149, 3.04, 0.122, post)
      } else windowPane(g, 2.96, 1.484, 1.038, 1.296)
    })
    g.local(v(s * 3.754, 0, 0), (s * Math.PI) / 2, () => {
      wall(g, 5.41)
      g.tri(v(-2.71, 3.683, 0), v(2.71, 3.683, 0), v(0, ridge, 0), stucco, M.Plaster)
      g.box(0, 3.89, 0.052, 5.423, 0.209, 0.176, post)
      for (let j of [-1, 1]) {
        windowPane(g, j * 1.284, 1.392, 1.156, 1.433, false, j < 0)
        g.beam(v(j * 2.53, 3.873, 0.071), v(0, 7.054, 0.071), 0.142, 0.156, post)
        g.box(j * 1.009, 4.759, 0.061, 0.143, 1.789, 0.154, tim)
        g.beam(v(j * 2.152, 3.896, 0.09), v(j * 1.045, 4.839, 0.09), 0.116, 0.116, post)
        g.beam(v(j * 2.63, 2.85, 0.07), v(j * 1.907, 3.671, 0.07), 0.109, 0.131, tim)
      }
      g.box(0, 2.146, 0.041, 0.179, 3.196, 0.159, post)
      g.box(0, 6.357, 0.058, 0.15, 1.413, 0.155, post)
      windowPane(g, 0, 4.388, 1.156, 1.108, true)
      firewood(g, v(1.268, 0, 0.064), 9, 4)
      barrel(g, -0.184, 0, 0.582, 0.319, 0.786)
    })
  }
  // The first two anchors are always the porch sconces, followed by the room lights.
  door(g)
  porch(g)
  roof(g)
  glass.quad(
    v(-2.444, 1.363, 3.79),
    v(-0.738, 1.363, 3.79),
    v(-0.738, 2.901, 3.79),
    v(-2.444, 2.901, 3.79),
    0xffab50,
    M.Pane,
  )
  ivy(g, -3.441, 3.846, 3.596)
  ivy(g, 0.031, 3.856, 2.223)
  barrel(g, -4.109, 0, 3.163)
  watering(g, -2.431, 0.004, 4.261)
  pot(g, -0.513, 0, 4.034, 0.258, 0.347)
  sprig(g, v(-0.513, 0.347, 4.034), 0.379, 0x698632, 0xec654a)
  lights.points.push(v(1.435, 2.033, 2.18), v(1.91, 5.089, 2.359), v(-1.59, 4.654, 3.423))
}
