import assert from 'node:assert/strict'
import { build } from 'esbuild'
const { outputFiles } = await build({
  stdin: {
    contents:
      "export * from './src/geometry';export * from './src/arbor';export * from './src/cottage';export * from './src/site'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
})
const scene = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
)
const { Geo, v, arbor, buildArbor, buildCottage, floor, top, height, home, lights } = scene
const close = (a, b) => Math.abs(a - b) < 1e-5
const flatDistance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
class Measuring extends Geo {
  boxes = []
  beams = []
  box(x, y, z, w, h, d, col, t) {
    const centre = this.world(v(x, y, z))
    this.boxes.push({ centre, w, h, d, base: centre.y - h / 2, cap: centre.y + h / 2 })
    super.box(x, y, z, w, h, d, col, t)
  }
  beam(p, q, w, h, c, t, up) {
    this.beams.push({ start: this.world(p), end: this.world(q), w, h })
    super.beam(p, q, w, h, c, t, up)
  }
}
const a = new Measuring(),
  b = new Measuring()
buildArbor(a, new Geo())
buildCottage(b, new Geo())
const pavers = a.boxes.filter((o) => close(o.cap, floor) && close(o.h, 0.1))
assert.equal(pavers.length, 56)
const feet = a.boxes.filter((o) => close(o.w, 0.105) && close(o.d, 0.105))
assert.equal(feet.length, 8)
for (const f of feet) {
  const { x, z } = f.centre
  assert.ok(close(f.base, floor))
  assert.ok(
    pavers.some(
      (o) => Math.abs(x - o.centre.x) < o.w / 2 + 0.0525 && Math.abs(z - o.centre.z) < o.d / 2 + 0.0525,
    ),
  )
}
const posts = a.boxes.filter((o) => close(o.w, 0.189) && close(o.d, 0.189))
assert.equal(posts.length, 4)
const sides = a.boxes.filter((o) => close(o.h, 0.826) && close(o.w, 0.138))
const backs = a.boxes.filter((o) => close(o.h, 0.828) && close(o.w, 0.133))
assert.equal(sides.length, 2)
assert.equal(backs.length, 2)
const rail = a.beams.filter((o) => close(o.w, 0.135) || close(o.w, 0.089))
assert.equal(rail.length, 14)
for (const r of rail) {
  for (const p of [r.start, r.end]) {
    assert.ok([...posts, ...sides, ...backs].some((o) => flatDistance(p, o.centre) < 1e-5))
  }
  assert.ok(r.start.z < arbor.z || r.end.z < arbor.z || close(r.start.x, r.end.x))
}
const braces = a.beams.filter((o) => close(o.w, 0.132) && close(o.h, 0.144))
assert.equal(braces.length, 8)
for (const l of braces) {
  assert.ok(posts.some((p) => flatDistance(p.centre, l.start) < 1e-5))
  assert.ok(flatDistance(l.end, arbor) < flatDistance(l.start, arbor))
  assert.ok(
    a.boxes.some(
      (o) =>
        close(o.centre.y, l.end.y) &&
        Math.abs(o.centre.x - l.end.x) < o.w / 2 &&
        Math.abs(o.centre.z - l.end.z) < o.d / 2,
    ),
  )
}
const planters = a.boxes.filter((o) => close(o.w, 2.398) && close(o.d, 0.382))
assert.equal(planters.length, 2)
const gap = Math.min(...planters.map((o) => Math.abs(o.centre.x - arbor.x) - (o.d + 0.035) / 2 - 2.34))
assert.ok(gap > 0.18)
assert.ok(planters.every((o) => close(o.base, height(o.centre.x, o.centre.z))))
const nursery = a.boxes.filter((o) => close(o.w, 0.087) && close(o.h, 0.872))
assert.equal(nursery.length, 4)
for (const leg of nursery) assert.ok(close(leg.base, height(leg.centre.x, leg.centre.z)))
const stairs = b.boxes.filter((o) => close(o.w, 1.588))
assert.equal(stairs.length, 3)
for (const stair of stairs)
  assert.ok(close(stair.base, height(home.x + stair.centre.x, home.z + stair.centre.z)))
assert.ok(lights.oil.y > top && lights.oil.y < top + 0.56)
assert.equal(lights.points.length, 6)
console.log('✓ 56 块铺地，8 个桌凳脚，4 根主柱，14 根栏杆横梁，8 根斜撑，2 个花箱，4 个工作台脚，3 级台阶')
console.log('✓ 花箱外沿至平台净距', gap.toFixed(3), 'm')
