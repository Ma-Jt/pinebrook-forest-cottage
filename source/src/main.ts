import { World } from './world'
import { CameraRig, reduceMotion, views } from './camera'
import { BrookAudio } from './audio'
import { Icon, icon } from './icons'
import { clamp } from './geometry'

const get = (id: string) => document.getElementById(id)!
const btn = (id: string) => get(id) as HTMLButtonElement
const canvas = get('scene') as HTMLCanvasElement
const intro = get('intro')
function problem(message: string) {
  intro.hidden = false
  intro.classList.remove('out')
  intro.querySelector<HTMLElement>('.load')!.hidden = true
  const p = get('problem')
  p.hidden = false
  p.textContent = message
}
let noticeTimer = 0
function notice(text: string) {
  get('notice').textContent = text
  get('notice').classList.add('show')
  clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => get('notice').classList.remove('show'), 2100)
}
const periods: [string, Icon][] = [
  ['清晨', 'dawn'],
  ['午后', 'sun'],
  ['黄昏', 'evening'],
  ['月夜', 'moon'],
]
const state = { period: 1, house: true, oil: true, hidden: false }
const audio = new BrookAudio()
let world: World,
  rig: CameraRig,
  contextLost = false
const nav = get('views'),
  time = get('time'),
  times = get('times')
function menu(open: boolean) {
  times.hidden = !open
  time.setAttribute('aria-expanded', String(open))
}
function period(i: number) {
  state.period = i
  const [name, svg] = periods[i]
  time.innerHTML = icon(svg) + name + icon('arrow')
  time.setAttribute('aria-label', '时段，' + name)
  times.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)))
  menu(false)
  audio.night = i === 3
}
function auto(on: boolean) {
  rig.auto = on
  btn('orbit').innerHTML = icon(on ? 'stop' : 'orbit')
  btn('orbit').dataset.tip = on ? '停止环绕 · R' : '自动环绕 · R'
  btn('orbit').setAttribute('aria-pressed', String(on))
}
function engage() {
  if (rig.auto) auto(false)
  get('hint').classList.add('gone')
}
function view(i: number) {
  engage()
  rig.go(i)
  nav.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
}
let hideTimer = 0
function reveal() {
  get('show').classList.remove('quiet')
  clearTimeout(hideTimer)
  hideTimer = window.setTimeout(() => get('show').classList.add('quiet'), 2400)
}
function hide(hidden: boolean) {
  menu(false)
  state.hidden = hidden
  document.body.classList.toggle('hidden', hidden)
  get('ui').inert = hidden
  get('show').hidden = !hidden
  if (hidden) {
    canvas.focus()
    reveal()
  }
}
function fullIcon() {
  const full = !!document.fullscreenElement
  btn('fullscreen').innerHTML = icon(full ? 'exit' : 'full')
  btn('fullscreen').setAttribute('aria-label', full ? '退出全屏' : '全屏')
  btn('fullscreen').dataset.tip = full ? '退出全屏 · F' : '全屏 · F'
}
function hookUI() {
  views.forEach(([label, glyph], i) => {
    const b = document.createElement('button')
    b.id = 'view' + i
    b.setAttribute('aria-pressed', String(i === 0))
    b.innerHTML = icon(glyph) + label
    b.title = label + ' (' + (i + 1) + ')'
    b.onclick = () => view(i)
    nav.appendChild(b)
  })
  get('hint').innerHTML = matchMedia('(pointer:coarse)').matches
    ? '单指旋转<i></i>双指缩放或平移'
    : icon('mouse') + '拖动旋转<i></i>' + icon('scroll') + '滚轮缩放<i></i>' + icon('pan') + '右键平移'
  periods.forEach(([name, svg], i) => {
    const b = document.createElement('button')
    b.id = 'period' + i
    b.innerHTML = icon(svg) + name
    b.onclick = () => {
      period(i)
      btn('time').focus({ preventScroll: true })
    }
    times.appendChild(b)
  })
  period(state.period)
  time.onclick = () => menu(times.hidden)
  window.addEventListener('pointerdown', (e) => {
    if (!get('skybox').contains(e.target as Node)) menu(false)
    if (state.hidden) reveal()
  })
  get('skybox').addEventListener('focusout', (e) => {
    if (e.relatedTarget && !get('skybox').contains(e.relatedTarget as Node)) menu(false)
  })
  for (const group of ['house', 'oil'] as const) {
    const b = btn(group)
    b.insertAdjacentHTML('afterbegin', icon(group === 'house' ? 'homeGlow' : 'lantern'))
    b.onclick = () => {
      state[group] = !state[group]
      b.setAttribute('aria-checked', String(state[group]))
    }
  }
  auto(false)
  btn('orbit').onclick = () => {
    auto(!rig.auto)
    get('hint').classList.add('gone')
  }
  btn('reset').innerHTML = icon('reset')
  btn('reset').onclick = () => view(0)
  btn('hide').innerHTML = icon('eyeoff')
  btn('hide').onclick = () => hide(true)
  btn('show').innerHTML = icon('eye')
  btn('show').onclick = () => hide(false)
  btn('sound').innerHTML = icon('mute')
  btn('sound').onclick = async () => {
    try {
      await audio.set(!audio.on)
      btn('sound').innerHTML = icon(audio.on ? 'audio' : 'mute')
      btn('sound').dataset.tip = audio.on ? '关闭环境音 · M' : '开启环境音 · M'
      btn('sound').setAttribute('aria-pressed', String(audio.on))
    } catch {
      notice('当前浏览器未能开启音频')
    }
  }
  fullIcon()
  document.addEventListener('fullscreenchange', fullIcon)
  btn('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen()
      else {
        hide(true)
        notice('当前浏览器不支持全屏，已隐藏界面')
      }
    } catch {
      notice('浏览器阻止了全屏显示')
    }
  }
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === 'escape') {
      if (!times.hidden) {
        menu(false)
        time.focus()
      } else if (state.hidden) hide(false)
      else if (rig.auto) auto(false)
      return
    }
    if (k === 'h' && !e.repeat) {
      hide(!state.hidden)
      return
    }
    if (/^[1-5]$/.test(k) && !e.repeat) {
      view(Number(k) - 1)
      return
    }
    const ids: Record<string, string> = {
      l: 'house',
      o: 'oil',
      f: 'fullscreen',
      m: 'sound',
      r: 'orbit',
      '0': 'reset',
    }
    if (ids[k] && !e.repeat) btn(ids[k]).click()
    if (k === '=' || k === '+') rig.zoom(0.91)
    if (k === '-') rig.zoom(1.1)
    if (k.startsWith('arrow')) {
      e.preventDefault()
      rig.orbit(
        k === 'arrowright' ? 0.069 : k === 'arrowleft' ? -0.069 : 0,
        k === 'arrowup' ? -0.051 : k === 'arrowdown' ? 0.051 : 0,
      )
    }
  })
}
let previous = 0,
  clock = 1.78,
  homeLevel = 1,
  oilLevel = 1,
  raf = 0
let frames = 0,
  slow = 0,
  elapsed = 0,
  checks = 0
function adapt(dt: number) {
  // Downshift on sustained GPU pressure, never on a single late frame or tab change.
  if (dt > 0.23 || document.hidden) return
  elapsed += dt
  frames++
  if (dt > 0.041) slow++
  if (elapsed < 2.54) return
  const fps = frames / elapsed
  if (checks++ > 0 && fps < 29 && slow > frames * 0.47 && world.quality > 0.637) {
    world.quality = Math.max(0.633, world.quality * 0.83)
    world.resize()
  }
  frames = 0
  slow = 0
  elapsed = 0
}
function approach(v: number, to: number, dt: number) {
  const val = v + (to - v) * (1 - Math.exp(-dt * 8.27))
  return Math.abs(to - val) < 0.001 ? to : val
}
function tick(now: number) {
  if (contextLost || document.hidden) return
  const delta = previous ? (now - previous) / 1000 : 1 / 60
  previous = now
  const dt = clamp(delta, 0.001, 0.105)
  if (!reduceMotion) clock += dt
  rig.tick(dt)
  homeLevel = approach(homeLevel, +state.house, dt)
  oilLevel = approach(oilLevel, +state.oil, dt)
  world.update(clock, dt, state.period, homeLevel, oilLevel)
  world.draw()
  adapt(delta)
  raf = requestAnimationFrame(tick)
}
function resume() {
  cancelAnimationFrame(raf)
  previous = 0
  if (!contextLost && !document.hidden) raf = requestAnimationFrame(tick)
}
function start() {
  try {
    world = new World(canvas)
    world.build()
    rig = new CameraRig(world.camera, world.focus, canvas, engage)
    hookUI()
    window.addEventListener('resize', () => {
      world.resize()
      rig.resize()
    })
    document.addEventListener('visibilitychange', () => {
      audio.visible(!document.hidden)
      resume()
    })
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      contextLost = true
      cancelAnimationFrame(raf)
      notice('画面暂停，正在恢复图形环境')
    })
    canvas.addEventListener('webglcontextrestored', () => {
      contextLost = false
      world.shadowDirty = true
      world.reflectionDirty = true
      world.resize()
      resume()
    })
    if (new URLSearchParams(location.search).has('inspect')) {
      Object.assign(window, { world, rig, sceneState: state, audioState: audio })
    }
    world.update(clock, 0.016, state.period, 1, 1)
    world.draw()
    requestAnimationFrame(() => {
      intro.classList.add('out')
      document.body.dataset.ready = 'yes'
      setTimeout(() => (intro.hidden = true), 610)
      resume()
    })
  } catch (e) {
    console.error(e)
    problem('场景加载失败。请使用支持 WebGL 2 的浏览器，开启硬件加速后刷新页面。')
  }
}
requestAnimationFrame(() => requestAnimationFrame(start))
