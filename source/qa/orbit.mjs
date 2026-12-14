import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', headless: true })
const ray = (
  await build({
    stdin: {
      contents: "import {Raycaster} from 'three';window.newRay=()=>new Raycaster()",
      resolveDir: process.cwd(),
    },
    minify: true,
    bundle: true,
    write: false,
  })
).outputFiles[0].text
try {
  const page = await browser.newPage({ viewport: { width: 912, height: 570 } })
  await page.goto(pathToFileURL('../松溪山居.html').href + '?inspect')
  await page.waitForFunction(() => document.body.dataset.ready)
  await page.addScriptTag({ content: ray })
  const data = await page.evaluate(() => {
    const xyz = (t) => t.toArray().map((n) => Number(n.toFixed(2)))
    function test() {
      const r = newRay(),
        results = [],
        detail = [],
        camera = world.camera
      r.layers.enableAll()
      for (let [x, y] of [
        [0, 0],
        [-0.32, 0.24],
        [0.32, 0.24],
        [0, -0.29],
      ]) {
        r.setFromCamera({ x, y }, camera)
        const ray = r.intersectObjects(world.scene.children, true)
        const first = ray.find((hit) => {
          const geom = hit.object.geometry
          if (hit.object.isSprite || hit.object.isPoints || !hit.object.name) return false
          if (geom.attributes.treeId) {
            let i = geom.attributes.treeId.getX(hit.face.a)
            if (world.fadeValues[i] === 0) return false
          }
          return true
        })
        if (first) {
          results.push(+first.distance.toFixed(2))
          const id = first.object.geometry.attributes.treeId?.getX(first.face.a)
          if (first.distance < 5.2)
            detail.push({
              name: first.object.name,
              id,
              root: id != null ? xyz(world.trees[id].root) : null,
              pt: xyz(first.point),
            })
        }
      }
      return { pos: xyz(camera.position), results, detail }
    }
    const out = []
    for (let a of [4.77, ...Array.from({ length: 72 }, (_, i) => (i * Math.PI) / 36)]) {
      rig.now.theta = a
      rig.goal.theta = a
      rig.tick(0.11)
      world.update(1, 1, 1, 1, 1)
      const t = test()
      if (t.detail.length || a === 4.77) out.push({ a, ...t })
    }
    return out
  })
  const blocked = data.filter((d) => d.detail.length)
  if (blocked.length) throw Error('Near obstructions: ' + JSON.stringify(blocked))
  console.log('✓ 全景水平环绕每隔 5° 检查四条视线，另查左侧树冠处，未发现 5.2 米内的近景遮挡')
} finally {
  await browser.close()
}
