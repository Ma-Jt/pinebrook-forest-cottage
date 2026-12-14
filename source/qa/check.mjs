import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', headless: true })
const file = pathToFileURL('../松溪山居.html').href + '?inspect'
const failures = [],
  report = []
const dir = 'qa/review/'
mkdirSync(dir, { recursive: true })
function log(message, data) {
  console.log('✓', message, data ?? '')
  report.push({ message, data })
}
async function open(opts) {
  const p = await browser.newPage(opts)
  p.on('pageerror', (e) => failures.push(e.message))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) failures.push(m.text().slice(0, 320))
  })
  p.on('request', (r) => {
    if (!/^(file:|data:|blob:)/.test(r.url())) failures.push(r.url())
  })
  await p.goto(file)
  await p.waitForFunction(() => document.body.dataset.ready === 'yes', {}, { timeout: 15000 })
  await p.waitForTimeout(700)
  return p
}
async function checkBounds(p, sizes) {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(110)
    const err = await p.evaluate(() => {
      let boxes = ['.signature', '.tools', '#lights', '#views', '.actions'].map((k) => [
        k,
        document.querySelector(k).getBoundingClientRect(),
      ])
      let errors = []
      for (let [k, a] of boxes) {
        if (a.x < 0 || a.right > innerWidth + 0.5 || a.y < 0 || a.bottom > innerHeight + 0.5)
          errors.push(k + ' outside')
        for (let [id, b] of boxes)
          if (id !== k && a.right > b.x && b.right > a.x && b.bottom > a.y && a.bottom > b.y)
            errors.push(k + ' covers ' + id)
      }
      return errors
    })
    if (err.length) failures.push([width, height, ...err])
  }
  log('控制区边界和交叠检查', sizes)
}
try {
  const p = await open({ viewport: { width: 1440, height: 900 } })
  const shot = async (name) => p.screenshot({ path: dir + name + '.png', timeout: 15000 })
  const click = async (id) => p.locator('#' + id).click({ timeout: 5000 })
  const key = (k) => p.keyboard.press(k)
  const coords = () =>
    p.evaluate(() => [
      ...world.camera.position.toArray(),
      ...world.focus.toArray(),
      world.camera.position.distanceTo(world.focus),
    ])
  const wait = (c) => p.waitForFunction(c, {}, { timeout: 5000 })
  const pause = (ms) => p.waitForTimeout(ms)
  async function drag(dx, dy, button = 'left') {
    await p.mouse.move(701, 378)
    await p.mouse.down({ button })
    await p.mouse.move(701 + dx, 378 + dy, { steps: 8 })
    await p.mouse.up({ button })
    await pause(530)
  }
  const initial = await coords()
  await shot('01-panorama')
  const geometry = await p.evaluate(() => {
    const entries = []
    world.scene.traverse((obj) => {
      if (!obj.geometry || !obj.name) return
      const geo = obj.geometry
      for (const [k, attribute] of Object.entries(geo.attributes)) {
        if (!attribute.array.every(Number.isFinite)) throw Error(obj.name + ' ' + k + ' invalid')
        if (attribute.count !== geo.attributes.position.count) throw Error('vertex attribute mismatch')
      }
      geo.computeBoundingBox()
      entries.push([obj.name, geo.attributes.position.count / 3])
    })
    if (world.trees.length > 4096) throw Error('tree visibility atlas capacity')
    return {
      batches: entries.length,
      trees: world.trees.length,
      triangles: world.totalTriangles,
      lights: world.bulbs.length,
      glowSprites: world.haloes.length,
    }
  })
  assert(geometry.lights === 6 && geometry.glowSprites >= 10 && geometry.trees > 100)
  log('几何数据、光源和树木可见性缓冲区', geometry)
  await drag(222, 43)
  assert(Math.abs((await coords())[0] - initial[0]) > 2)
  const r = (await coords())[6]
  await p.mouse.wheel(0, -230)
  await pause(558)
  assert((await coords())[6] < r * 0.9)
  const old = (await coords()).slice(3, 6)
  await drag(105, 42, 'right')
  assert(Math.abs((await coords())[3] - old[0]) > 0.25)
  await click('reset')
  await pause(1520)
  assert((await coords()).every((x, i) => Math.abs(x - initial[i]) < 0.001))
  log('拖动、滚轮、右键平移、重置')
  await click('orbit')
  await pause(710)
  assert(Math.abs((await coords())[0] - initial[0]) > 0.45)
  await drag(-54, 0)
  assert(!(await p.evaluate(() => rig.auto)))
  log('自动环绕与手动接管')
  for (let i = 0; i < 5; i++) {
    await click('view' + i)
    await pause(1650)
    assert(await p.evaluate((i) => rig.index === i && !rig.flight && rig.modified === false, i))
    if (i) await shot('view-' + i)
  }
  log('全部五个镜头预设')
  for (const i of [0, 2, 3]) {
    await click('time')
    await click('period' + i)
    await pause(1170)
    assert.equal(await p.evaluate(() => sceneState.period), i)
  }
  await key('1')
  await pause(1590)
  await shot('02-night')
  const levels = () => p.evaluate(() => [world.u.homeOn.value, world.u.lampOn.value])
  const a = await levels()
  assert(a[0] > 0.98 && a[1] > 0.93)
  await click('house')
  await pause(950)
  const b = await levels()
  assert(b[0] < 0.001 && b[1] > 0.93)
  await shot('03-oil-only')
  const fade = await p.evaluate(async () => {
    document.getElementById('oil').click()
    const vs = []
    for (let i = 0; i < 9; i++) {
      await new Promise(requestAnimationFrame)
      vs.push(world.u.lampOn.value)
    }
    return vs
  })
  assert(fade.some((x) => x > 0.02 && x < 0.93))
  await pause(950)
  assert.deepEqual(await levels(), [0, 0])
  await shot('04-all-off')
  await key('l')
  await pause(930)
  assert.deepEqual(await levels(), [1, 0])
  await shot('05-house-only')
  await key('3')
  await pause(1570)
  await shot('06-table-off')
  await key('o')
  await pause(989)
  await shot('07-table-on')
  log(
    '四组灯光组合及油灯渐变',
    fade.map((f) => +f.toFixed(3)),
  )
  const follow = await p.evaluate(() => {
    const p = world.house.position.clone(),
      local = world.bulbs.map((q) => world.house.worldToLocal(q.clone()))
    const before = world.u.oil.value.clone()
    world.placeHouse(p.clone().addScalar(0.44), 1.21, 0.12)
    const drift = Math.max(...local.map((q, i) => world.house.localToWorld(q).distanceTo(world.bulbs[i])))
    const scale = world.u.homeScale.value
    const oil = world.u.oil.value.distanceTo(before)
    world.placeHouse(p, 1)
    return { drift, scale, oil }
  })
  assert(follow.drift < 1e-5 && follow.scale === 1.21 && follow.oil === 0)
  log('模型平移、旋转及等比缩放后的灯光锚点和照明半径', follow)
  await click('sound')
  await wait(() => audioState.on && audioState.ctx.state === 'running')
  await key('m')
  await wait(() => !audioState.on && audioState.ctx.state === 'suspended')
  await click('hide')
  assert(await p.evaluate(() => sceneState.hidden && document.getElementById('ui').inert))
  await key('Escape')
  assert(!(await p.evaluate(() => sceneState.hidden)))
  if (await p.evaluate(() => document.fullscreenEnabled)) {
    await click('fullscreen')
    await wait(() => !!document.fullscreenElement)
    await click('fullscreen')
    await wait(() => !document.fullscreenElement)
  }
  log('音频启停、隐藏与恢复界面、全屏切换')
  await click('time')
  await click('period1')
  await key('0')
  await pause(1650)
  for (const [name, angle] of [
    ['right', 1.54],
    ['back', 3.41],
    ['left', 4.77],
    ['river', -0.715],
  ]) {
    await p.evaluate((theta) => {
      rig.orbit(theta - rig.goal.theta, 0)
    }, angle)
    await pause(1200)
    await shot('orbit-' + name)
  }
  log('环绕抽查四个方位')
  await checkBounds(p, [
    [1366, 768],
    [960, 650],
    [890, 660],
    [768, 1024],
    [844, 390],
    [662, 375],
    [480, 780],
    [390, 844],
    [360, 740],
    [320, 568],
  ])
  const gl = await p.evaluate(() => world.renderer.getContext().getError())
  assert.equal(gl, 0)
  await p.close()
  const phone = await open({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  await phone.screenshot({ path: dir + '08-phone.png' })
  const cdp = await phone.context().newCDPSession(phone)
  const touch = (type, pts) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
  const measure = () =>
    phone.evaluate(() => [
      world.camera.position.x,
      world.camera.position.distanceTo(world.focus),
      world.focus.y,
    ])
  const t0 = await measure()
  await touch('touchStart', [[190, 350]])
  await touch('touchMove', [[264, 392]])
  await touch('touchEnd', [])
  await phone.waitForTimeout(590)
  const t1 = await measure()
  await touch('touchStart', [
    [110, 404],
    [249, 405],
  ])
  await touch('touchMove', [
    [62, 371],
    [309, 371],
  ])
  await touch('touchEnd', [])
  await phone.waitForTimeout(569)
  const t2 = await measure()
  assert(Math.abs(t1[0] - t0[0]) > 1 && t2[1] < t1[1] * 0.88 && Math.abs(t2[2] - t1[2]) > 0.1)
  await phone.locator('#oil').tap()
  assert.equal(await phone.locator('#oil').getAttribute('aria-checked'), 'false')
  log('模拟触屏单指旋转、双指缩放和平移、点击开关')
  await phone.close()
  assert.deepEqual(failures, [])
  log('控制台、WebGL、离线资源检查通过')
} finally {
  writeFileSync(dir + 'result.json', JSON.stringify({ report, failures }, null, 2))
  await browser.close()
}
