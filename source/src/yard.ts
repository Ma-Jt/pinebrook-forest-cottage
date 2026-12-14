import { Geo, M, v, V, Y, mid, plus, polar, tau, pick, tint, rand } from './geometry'
import {
  tim,
  oak,
  edge,
  dark,
  iron,
  rope,
  slate,
  shale,
  arch,
  barrel,
  tiles,
  roofCap,
  sprig,
  watering,
  leaf,
  pot,
} from './details'
import { well, ground, bridgeX, bridgeZ, bridgeAngle } from './site'
function wellHouse(g: Geo) {
  g.local(well, -0.21, () => {
    for (let j = 0; j < 5; j++) {
      const r = j === 4 ? 0.776 : 0.698
      for (let i = 0; i < 14; i++) {
        const a = (tau * (i + (j % 2) * 0.5)) / 14
        const p = polar(a, r, 0.091 + j * 0.187)
        g.local(p, Math.PI / 2 - a, () => {
          g.box(
            0,
            0,
            j === 4 ? -0.074 : 0,
            j === 4 ? 0.319 : 0.309,
            0.182,
            j === 4 ? 0.331 : 0.26,
            pick(slate),
            M.Matte,
          )
        })
      }
    }
    g.cyl(0, 0.718, 0, 0.577, 0.58, 0.018, 0x29454b, 18, M.Matte)
    for (const a of [-1, 1]) {
      g.box(a * 0.834, 1.123, 0, 0.163, 2.246, 0.174, tim)
      g.box(a * 0.834, 2.169, 0, 0.209, 0.145, 1.659, tim)
      g.box(a * 0.834, 2.46, 0, 0.14, 0.673, 0.163, oak)
      for (const b of [-1, 1]) g.beam(v(a * 0.834, 1.873, 0), v(a * 0.834, 2.194, b * 0.389), 0.085, 0.083, oak)
      tiles(g, v(-1.114, 2.833, 0), v(2.228, 0, 0), v(0, -0.714, a * 0.904), 8, 4, shale)
      g.box(0, 2.113, a * 0.838, 2.24, 0.122, 0.109, tim)
      for (const b of [-1, 1]) g.beam(v(a * 1.096, 2.801, 0), v(a * 1.096, 2.096, b * 0.924), 0.12, 0.127, tim)
    }
    roofCap(g, v(-1.145, 2.966, 0), v(1.145, 2.966, 0), 0.092, shale)
    g.rod(v(-1.047, 1.672, 0), v(1.116, 1.672, 0), 0.075, 0.075, oak)
    for (let i = -6; i < 6; i++)
      g.rod(v(i * 0.034, 1.672, 0), v((i + 1) * 0.034, 1.672, 0), 0.119, 0.108, rope, 12, M.Matte)
    g.rod(v(0, 1.678, 0.103), v(0, 0.719, 0.103), 0.015, 0.015, rope, 6, M.Matte)
    g.box(1.065, 1.518, 0, 0.068, 0.381, 0.079, iron, M.Metal)
    g.rod(v(1.04, 1.353, 0), v(1.294, 1.353, 0), 0.041, 0.055, oak)
    barrel(g, -0.294, 0.937, 0.615, 0.173, 0.298, true)
    arch(g, -0.294, 1.189, 0.615, 0.166, iron, M.Metal, 0.013, Math.PI, 0.012, 10, 0.015)
    pot(g, -0.898, 0, 0.649, 0.232, 0.362)
    sprig(g, v(-0.898, 0.362, 0.649), 0.322, 0x708b26, 0xf1af23)
  })
}
function bridge(g: Geo) {
  g.local(v(bridgeX, 0, bridgeZ), bridgeAngle, () => {
    const len = 2.84
    const y = (z: number) => 0.127 + 0.125 * (1 - (z * z) / (len * len))
    const pt = (x: number, z: number, h = 0) => v(x, y(z) + h, z)
    // One broad split log with bark skirts and shallow adze marks.
    for (let i = 0; i < 16; i++) {
      const a = -len + (2 * len * i) / 16,
        b = a + len / 8
      const l = pt(0, a, -0.142),
        r = pt(0, b, -0.142)
      g.beam(l, r, 1.143, 0.276, 0x805034)
      for (const s of [-1, 1]) {
        g.rod(pt(s * 0.529, a, -0.157), pt(s * 0.529, b, -0.157), 0.131, 0.134, 0x624029, 8)
        g.rod(pt(s * 0.381, a, -0.312), pt(s * 0.381, b, -0.312), 0.115, 0.112, 0x513121, 7)
      }
      for (let n = 0; n < 4; n++) {
        const z = rand(a, b),
          x = rand(-0.51, 0.22)
        g.tri(
          pt(x, z, 0.004),
          pt(x + 0.35, z + 0.005, 0.004),
          pt(x + 0.065, z + 0.015, 0.005),
          0x593720,
          M.Matte,
          Y,
        )
      }
    }
    for (const a of [-1, 1]) {
      for (const s of [-1, 1]) {
        const z = a * (len - 0.292)
        g.cyl(s * 0.644, -0.382, z, 0.103, 0.088, s === -1 ? 1.283 : 0.885, tim, 8)
        for (let j = 0; j < 3; j++)
          g.cyl(s * 0.644, (s === -1 ? 0.724 : 0.339) + 0.033 * j, z, 0.109, 0.108, 0.028, rope, 9, M.Matte)
        g.cyl(s * 0.644, s === -1 ? 0.897 : 0.498, z, 0.086, 0.084, 0.012, edge, 8)
      }
      g.box(0, -0.089, a * (len - 0.299), 1.64, 0.235, 0.32, dark)
      g.box(0, 0.034, a * (len + 0.131), 1.28, 0.127, 0.293, oak)
      g.box(0, 0.099, a * (len - 0.011), 1.36, 0.121, 0.151, 0x966239)
    }
    for (let i = 0; i < 2; i++) {
      const ropePts = Array.from({ length: 17 }, (_, j) =>
        v(-0.644, 0.793 + i * 0.039 - 0.221 * Math.sin((j * Math.PI) / 16), 2 * (len - 0.292) * (j / 16 - 0.5)),
      )
      g.pipe(ropePts, 0.024, rope, 6, M.Matte)
    }
  })
}
function fence(g: Geo, p: V, q: V, n: number) {
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const pos = mid(p, q, i / n)
    return ground(pos.x, pos.z)
  })
  points.forEach((a, i) => {
    const h = rand(0.875, 1.028)
    g.box(a.x, a.y + h * 0.5 - 0.082, a.z, 0.142, h + 0.164, 0.146, tint(oak, rand(0.65, 0.98)))
    g.cyl(a.x, a.y + h, a.z, 0.109, 0.038, 0.109, tim, 4)
    if (i) {
      for (let y of [0.337, 0.756])
        g.beam(plus(points[i - 1], Y, y), plus(a, Y, y), 0.074, 0.109, tint(oak, rand(0.75, 1)))
      if (i % 4 === 1) g.beam(plus(points[i - 1], Y, 0.325), plus(a, Y, 0.732), 0.079, 0.076, tim)
    }
  })
}
function vegetables(g: Geo) {
  g.local(v(-9.273, 0, -0.717), 0, () => {
    for (let i = -1; i <= 1; i++) {
      g.local(v(i * 1.203, 0, 0), 0, () => {
        g.box(0, 0.083, 0, 0.964, 0.233, 4.261, 0x593522, M.Soil)
        for (const s of [-1, 1]) {
          g.box(s * 0.495, 0.119, 0, 0.057, 0.253, 4.269, oak)
          g.box(0, 0.119, s * 2.149, 1.054, 0.253, 0.054, tim)
        }
        for (let j = -3; j <= 3; j++)
          for (const s of [-1, 1]) {
            const p = v(s * 0.223, 0.207, j * 0.57 + rand(-0.08, 0.08))
            if (i === -1) {
              sprig(g, p, 0.246)
              g.oval(
                plus(p, Y, 0.168),
                0.175,
                0.157,
                0.179,
                pick([0x9eb73c, 0x859f39, 0xb1bb51]),
                M.Leaf,
                true,
                0.12,
              )
              continue
            }
            if (i === 0) {
              g.oval(plus(p, Y, 0.029), 0.084, 0.066, 0.081, 0xf78321)
              sprig(g, p, 0.17, 0x688f34)
              continue
            }
            g.rod(p, plus(p, Y, 1.07), 0.021, 0.018, edge, 5)
            for (let k = 0; k < 5; k++) {
              const b = plus(p, Y, 0.17 + k * 0.18),
                a = rand(0, tau)
              for (let m = 0; m < 4; m++) {
                const q = plus(b, polar(a + m * 1.57, 0.222, -0.058))
                leaf(g, b, q, 0.068, pick([0x63802d, 0x527425, 0x819c35]), 0.106)
              }
              if (rand() < 0.67)
                g.oval(
                  plus(b, polar(a, 0.149, -0.053)),
                  0.086,
                  0.093,
                  0.088,
                  pick([0xc52f15, 0xef561d, 0xb7a833]),
                )
            }
          }
        const p = v(-0.29, 0.2, 2.015)
        g.rod(p, plus(p, Y, 0.456), 0.018, 0.017, oak)
        g.box(p.x, 0.613, p.z, 0.263, 0.156, 0.029, 0xe2bd89)
        g.oval(v(p.x, 0.61, p.z + 0.024), 0.042, 0.05, 0.013, [0x598539, 0xd46c1c, 0xb9361b][i + 1])
      })
    }
  })
  watering(g, -8.369, 0, 1.972)
}
export function yard(g: Geo) {
  bridge(g)
  wellHouse(g)
  vegetables(g)
  for (const [a, b, n] of [
    [v(-11.56, 0, 1.81), v(-11.56, 0, -4.574), 4],
    [v(-11.56, 0, -4.572), v(-7.839, 0, -4.608), 3],
    [v(-12.2, 0, 6.29), v(-8.84, 0, 5.158), 2],
    [v(-6.57, 0, 5.61), v(-3.69, 0, 6.87), 2],
    [v(8.966, 0, 2.509), v(10.905, 0, -2.141), 3],
    [v(10.823, 0, -4.557), v(7.734, 0, -6.237), 2],
    [v(7.734, 0, -6.237), v(2.135, 0, -6.206), 4],
    [v(-4.56, 0, -6.59), v(0.76, 0, -7.056), 3],
    [v(-4.268, 0, 14.478), v(0.268, 0, 13.722), 3],
  ] as [V, V, number][])
    fence(g, a, b, n)
}
