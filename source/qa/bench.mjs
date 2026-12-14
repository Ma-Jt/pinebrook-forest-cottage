import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({ headless: true, channel: process.env.BROWSER || 'chrome' })
try {
  const p = await b.newPage({
    viewport: { width: Number(process.env.W) || 1440, height: Number(process.env.H) || 900 },
    deviceScaleFactor: +process.env.DPR || 1,
  })
  p.on('console', (m) => console.log(m.type(), m.text().slice(0, 500)))
  p.on('pageerror', (m) => console.error(m))
  await p.goto(pathToFileURL('../松溪山居.html').href + '?inspect')
  await p.waitForFunction(() => document.body.dataset.ready === 'yes')
  console.log('start time', await p.evaluate(() => performance.now()))
  await p.waitForTimeout(1000)
  for (const auto of [false, true, false]) {
    console.log(
      await p.evaluate(async (auto) => {
        let gl = world.renderer.getContext()
        rig.auto = auto
        const frames = [],
          calls = [],
          tris = [],
          t0 = performance.now()
        let last = t0
        for (let i = 0; i < 200; i++) {
          const t = await new Promise((resolve) => requestAnimationFrame(resolve))
          if (i > 0) frames.push(t - last)
          last = t
          calls.push(world.renderer.info.render.calls)
          tris.push(world.renderer.info.render.triangles)
          if (t - t0 > 3350) break
        }
        frames.sort((x, y) => x - y)
        return {
          auto,
          px: [gl.drawingBufferWidth, gl.drawingBufferHeight],
          quality: world.quality,
          frames: frames.length,
          fps: Math.round((1000 * frames.length) / (last - t0)),
          p50: frames[Math.floor(frames.length * 0.5)],
          p90: frames[Math.floor(frames.length * 0.9)],
          calls: [Math.min(...calls), Math.max(...calls)],
          triangles: [Math.min(...tris), Math.max(...tris)],
          mem: world.renderer.info.memory,
          err: gl.getError(),
        }
      }, auto),
    )
  }
} finally {
  await b.close()
}
