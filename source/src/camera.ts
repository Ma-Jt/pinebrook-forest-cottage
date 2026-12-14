import { Box3, PerspectiveCamera, Ray, Spherical } from 'three'
import { v, V, delta, plus, clamp, smooth, mid, tau } from './geometry'
import { height } from './site'
import { Icon } from './icons'

type Pose = { target: V; theta: number; phi: number; r: number; fov: number }
type Preset = [string, Icon, V, V, number]
export const views: Preset[] = [
  ['全景', 'hill', v(5.54, 7.56, 21.64), v(0.03, 2.27, 1.67), 42.5],
  ['小屋', 'house', v(1.47, 3.54, 11.89), v(-2.25, 3.14, 1.53), 44],
  ['木亭', 'gazebo', v(6.624, 2.076, 5.376), v(5.45, 1.351, 0.386), 42],
  ['溪桥', 'bridge', v(-2.349, 2.369, 12.559), v(1.452, 1.192, 7.293), 47],
  ['菜园', 'plant', v(-11.715, 5.155, 3.053), v(-8.728, 0.905, -0.349), 49],
]
function pose(index: number): Pose {
  const [, , eye, target, angle] = views[index]
  const spherical = new Spherical().setFromVector3(delta(target, eye))
  const ratio = innerWidth / innerHeight
  const f = clamp((1.5 - ratio) / 1.06)
  const zoom = 1 + (index === 0 ? 0.372 : 0.47) * f * f
  const t = target.clone()
  if (index === 0) t.y += 0.33 * f
  const angleExtra = (index === 0 ? 19.3 : 16) * f
  return {
    target: t,
    r: spherical.radius * zoom,
    theta: spherical.theta,
    phi: spherical.phi,
    fov: angle + angleExtra,
  }
}
function copy(a: Pose) {
  return { ...a, target: a.target.clone() }
}
function mixPose(a: Pose, b: Pose, t: number): Pose {
  const l = (x: number, y: number) => x + (y - x) * t
  return {
    target: mid(a.target, b.target, t),
    theta: l(a.theta, b.theta),
    phi: l(a.phi, b.phi),
    r: l(a.r, b.r),
    fov: l(a.fov, b.fov),
  }
}
export const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)').matches
const walls = [
  new Box3(v(-6.27, -0.48, -4.242), v(1.86, 4.268, 1.804)),
  new Box3(v(-5.866, -0.48, 1.342), v(1.834, 3.529, 3.193)),
  new Box3(v(-6.559, 3.671, -3.789), v(2.043, 6.184, 1.583)),
  new Box3(v(-5.658, 3.793, 1.41), v(-1.783, 5.978, 2.973)),
  new Box3(v(-6.553, 5.339, -2.743), v(2.038, 7.45, 0.268)),
  new Box3(v(2.725, 2.594, -2.146), v(8.29, 4.154, 2.602)),
  new Box3(v(-8.77, 0.0, 2.527), v(-6.44, 2.745, 4.317)),
]
function keepClear(p: V, focus: V, dir: V) {
  // A camera inside an opaque roof or wall moves just outside its near surface.
  for (let i = 0; i < 5; i++) {
    const b = walls.find((b) => b.containsPoint(p))
    if (!b) break
    const end = new Ray(p, dir).intersectBox(b, v())!
    if (!b.containsPoint(focus)) {
      const hit = new Ray(focus, dir).intersectBox(b, v())
      if (hit && hit.distanceTo(focus) > 0.85) {
        p.copy(plus(hit, dir, -0.219))
        continue
      }
    }
    if (end) p.copy(plus(end, dir, 0.184))
  }
  p.y = Math.max(p.y, height(p.x, p.z) + 0.684, 0.366)
}
export class CameraRig {
  index = 0
  auto = false
  modified = false
  private now = pose(0)
  private goal = copy(this.now)
  private flight?: { a: Pose; b: Pose; duration: number; start: number }
  private points = new Map<number, { x: number; y: number; pan: boolean }>()
  private moved = 0
  private lastTap = { t: 0, x: 0, y: 0 }
  constructor(
    private camera: PerspectiveCamera,
    private focus: V,
    canvas: HTMLCanvasElement,
    private input: () => void,
  ) {
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 2) return
      this.points.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        pan: e.button !== 0 || e.shiftKey || e.ctrlKey,
      })
      this.moved = this.points.size > 1 ? 100 : 0
      canvas.setPointerCapture(e.pointerId)
      canvas.classList.add(e.button === 0 ? 'grabbing' : 'panning')
    })
    const finish = (e: PointerEvent) => {
      if (!this.points.has(e.pointerId)) return
      this.points.delete(e.pointerId)
      if (this.points.size === 0) canvas.classList.remove('grabbing', 'panning')
      if (this.moved < 4 && e.type === 'pointerup' && e.button === 0) {
        const l = this.lastTap
        if (performance.now() - l.t < 322 && Math.hypot(l.x - e.clientX, l.y - e.clientY) < 24) {
          this.go(this.index)
          this.lastTap.t = 0
        } else this.lastTap = { t: performance.now(), x: e.clientX, y: e.clientY }
      }
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      canvas.addEventListener(type, finish)
    canvas.addEventListener('pointermove', (e) => {
      const p = this.points.get(e.pointerId)
      if (!p) return
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y
      if (!dx && !dy) return
      this.moved += Math.hypot(dx, dy)
      const other = Array.from(this.points.values()).find((q) => q !== p)
      if (other) {
        const d1 = Math.hypot(p.x - other.x, p.y - other.y),
          d2 = Math.hypot(e.clientX - other.x, e.clientY - other.y)
        if (d1 > 10 && d2 > 10) this.zoom(d1 / d2)
        this.pan(dx * 0.5, dy * 0.5)
      } else if (p.pan) this.pan(dx, dy)
      else this.orbit((-dx * 4.76) / innerHeight, (-dy * 3.23) / innerHeight)
      p.x = e.clientX
      p.y = e.clientY
    })
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        this.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 0.039 : e.ctrlKey ? 0.009 : 0.00143), -0.43, 0.43)))
      },
      { passive: false },
    )
    this.apply()
  }
  private manual() {
    if (this.flight) {
      this.goal = copy(this.now)
      this.flight = undefined
    }
    this.modified = true
    this.input()
  }
  orbit(dx: number, dy: number) {
    this.manual()
    this.goal.theta += dx
    this.goal.phi = clamp(this.goal.phi + dy, 0.205, 1.662)
  }
  zoom(factor: number) {
    this.manual()
    this.goal.r = clamp(this.goal.r * factor, 1.46, 37)
  }
  private pan(dx: number, dy: number) {
    this.manual()
    const f = (2 * Math.tan((this.now.fov * Math.PI) / 360) * this.now.r) / innerHeight
    const t = this.goal.target
    t.addScaledVector(v().setFromMatrixColumn(this.camera.matrix, 0), -dx * f)
    t.addScaledVector(v().setFromMatrixColumn(this.camera.matrix, 1), dy * f)
    t.clamp(v(-11.3, 0.325, -7.7), v(11.3, 6.9, 13.1))
  }
  go(index: number, instant = false) {
    this.index = index
    this.modified = false
    const b = pose(index),
      a = copy(this.now)
    b.theta += Math.round((a.theta - b.theta) / tau) * tau
    this.goal = copy(b)
    this.flight = { a, b, start: performance.now(), duration: instant || reduceMotion ? 0 : 1320 }
    if (this.flight.duration === 0) {
      this.now = copy(b)
      this.flight = undefined
      this.apply()
    }
  }
  resize() {
    if (!this.modified && !this.auto) this.go(this.index, true)
  }
  private apply() {
    const a = this.now,
      cam = this.camera
    const dir = v().setFromSphericalCoords(1, a.phi, a.theta)
    cam.position.copy(plus(a.target, dir, a.r))
    keepClear(cam.position, a.target, dir)
    if (cam.fov !== a.fov) {
      cam.fov = a.fov
      cam.updateProjectionMatrix()
    }
    this.focus.copy(a.target)
    cam.lookAt(a.target)
    cam.updateMatrixWorld()
  }
  tick(dt: number) {
    if (this.flight) {
      const f = this.flight,
        t = clamp((performance.now() - f.start) / f.duration)
      this.now = mixPose(f.a, f.b, smooth(0, 1, t))
      if (t >= 1) this.flight = undefined
    } else {
      if (this.auto) {
        this.goal.theta += dt * 0.109
        this.modified = true
      }
      const a = this.now,
        b = this.goal
      if (
        Math.abs(a.theta - b.theta) +
          Math.abs(a.phi - b.phi) +
          Math.abs(a.r - b.r) +
          a.target.distanceTo(b.target) <
        0.00002
      ) {
        this.now = copy(this.goal)
      } else this.now = mixPose(a, b, reduceMotion ? 1 : 1 - Math.exp(-dt * 15.47))
    }
    this.apply()
  }
}
