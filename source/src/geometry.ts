import * as T from 'three'
export type V = T.Vector3
export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const Y = v(0, 1, 0),
  X = v(1, 0, 0),
  Z = v(0, 0, 1),
  tau = Math.PI * 2
export const plus = (p: V, d: V, k = 1) => p.clone().addScaledVector(d, k)
export const mid = (a: V, b: V, k = 0.5) => a.clone().lerp(b, k)
export const delta = (a: V, b: V) => b.clone().sub(a)
export const cross = (a: V, b: V) => v().crossVectors(a, b).normalize()
export const clamp = (t: number, a = 0, b = 1) => Math.max(a, Math.min(t, b))
export function smooth(a: number, b: number, x: number) {
  let t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function polar(a: number, r: number, y = 0) {
  return v(Math.cos(a) * r, y, Math.sin(a) * r)
}
let seed = 346723
export function resetSeed(n: number) {
  seed = n
}
export function rand(a = 0, b = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export function pick<T>(ar: T[]) {
  return ar[Math.floor(rand() * ar.length)]
}
export function tint(c: number, f: number) {
  return (
    (Math.min(255, (c >> 16) * f) << 16) |
    (Math.min(255, ((c >> 8) & 255) * f) << 8) |
    Math.min(255, (c & 255) * f)
  )
}
export function mix(a: number, b: number, f: number) {
  return (
    ((((a >> 16) * (1 - f) + (b >> 16) * f) | 0) << 16) |
    (((((a >> 8) & 255) * (1 - f) + ((b >> 8) & 255) * f) | 0) << 8) |
    (((a & 255) * (1 - f) + (b & 255) * f) | 0)
  )
}
const lattice = Float32Array.from({ length: 65536 }, () => rand())
export function noise(x: number, z: number) {
  let i = Math.floor(x),
    j = Math.floor(z),
    f = smooth(0, 1, x - i),
    g = smooth(0, 1, z - j)
  const n = (a: number, b: number) => lattice[(a & 255) + (b & 255) * 256]
  return (n(i, j) * (1 - f) + n(i + 1, j) * f) * (1 - g) + (n(i, j + 1) * (1 - f) + n(i + 1, j + 1) * f) * g
}
export enum M {
  Matte,
  Wood,
  Leaf,
  Glass,
  Sconce,
  Flame,
  Soil,
  Far,
  Tile,
  Metal,
  Blade,
  Water,
  SoftLeaf,
  Plaster,
  Canvas,
  Room,
  Glint,
  Pane,
}
type VertexColor = number | number[]
const faceN = v(),
  temp = v(),
  p0 = v(),
  n0 = v()
const ico = new T.IcosahedronGeometry(1, 0).getAttribute('position')
const sphere = new T.IcosahedronGeometry(1, 1).getAttribute('position')
// All static surfaces share a compact colored vertex layout, including local wood-grain UVs.
export class Geo {
  pos: number[] = []
  norm: number[] = []
  color: number[] = []
  coord: number[] = []
  frame = new T.Matrix4()
  treeIds: number[] = []
  markTree(id: number, root: V) {
    let r2 = 0
    for (let i = this.treeIds.length * 3; i < this.pos.length; i += 3) {
      this.treeIds.push(id)
      r2 = Math.max(r2, (this.pos[i] - root.x) ** 2 + (this.pos[i + 2] - root.z) ** 2)
    }
    return Math.sqrt(r2)
  }
  local(p: V, angle: number, fn: () => void) {
    const old = this.frame
    this.frame = old.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(p))
    fn()
    this.frame = old
  }
  world(p: V) {
    return p.clone().applyMatrix4(this.frame)
  }
  vertex(p: V, n: V, c: number, t: number, u: number, w: number) {
    p0.copy(p).applyMatrix4(this.frame)
    n0.copy(n).transformDirection(this.frame)
    this.pos.push(p0.x, p0.y, p0.z)
    this.norm.push(n0.x, n0.y, n0.z)
    this.color.push(c >> 16, (c >> 8) & 255, c & 255, t)
    this.coord.push(u, w)
  }
  tri(a: V, b: V, c: V, col: VertexColor, t = M.Matte, n?: V, uv?: number[]) {
    if (!n) n = faceN.subVectors(b, a).cross(temp.subVectors(c, a)).normalize()
    const mono = typeof col === 'number'
    this.vertex(a, n, mono ? col : col[0], t, uv?.[0] ?? 0, uv?.[1] ?? 0)
    this.vertex(b, n, mono ? col : col[1], t, uv?.[2] ?? 1, uv?.[3] ?? 0)
    this.vertex(c, n, mono ? col : col[2], t, uv?.[4] ?? 0.5, uv?.[5] ?? 1)
  }
  quad(a: V, b: V, c: V, d: V, col: VertexColor, t = M.Matte, n?: V, u = 1, w = 1) {
    if (!n) n = faceN.subVectors(b, a).cross(temp.subVectors(c, a)).normalize()
    const mono = typeof col === 'number'
    const ca = mono ? col : col[0],
      cb = mono ? col : col[1],
      cc = mono ? col : col[2],
      cd = mono ? col : col[3]
    this.vertex(a, n, ca, t, 0, 0)
    this.vertex(b, n, cb, t, u, 0)
    this.vertex(c, n, cc, t, u, w)
    this.vertex(a, n, ca, t, 0, 0)
    this.vertex(c, n, cc, t, u, w)
    this.vertex(d, n, cd, t, 0, w)
  }
  // a,b,c are right-handed half axes. Grain follows a.
  block(p: V, a: V, b: V, c: V, color: number, t = M.Wood) {
    const A = plus(plus(plus(p, a, -1), b, -1), c),
      B = plus(A, a, 2),
      C = plus(B, b, 2),
      D = plus(A, b, 2)
    const E = plus(A, c, -2),
      F = plus(B, c, -2),
      G = plus(C, c, -2),
      H = plus(D, c, -2)
    const [u, h, w] = t === M.Wood ? [2 * a.length(), 2 * b.length(), 2 * c.length()] : [1, 1, 1]
    this.quad(A, B, C, D, color, t, c, u, h)
    this.quad(F, E, H, G, color, t, c.clone().negate(), u, h)
    this.quad(D, C, G, H, color, t, b, u, w)
    this.quad(E, F, B, A, color, t, b.clone().negate(), u, w)
    this.quad(B, F, G, C, color, t, a, w, h)
    this.quad(E, A, D, H, color, t, a.clone().negate(), w, h)
  }
  box(x: number, y: number, z: number, l: number, h: number, w: number, col: number, t = M.Wood) {
    const a = v(l * 0.5, 0, 0),
      b = v(0, h * 0.5, 0),
      c = v(0, 0, w * 0.5)
    if (t === M.Wood && h > l && h > w) this.block(v(x, y, z), b, c, a, col, t)
    else if (t === M.Wood && w > l) this.block(v(x, y, z), c, a, b, col, t)
    else this.block(v(x, y, z), a, b, c, col, t)
  }
  beam(a: V, b: V, w: number, h: number, col: number, t = M.Wood, up = Y) {
    const axis = delta(a, b).multiplyScalar(0.5)
    const r = cross(axis, Math.abs(axis.dot(up)) > 0.999 * axis.length() ? Z : up)
    this.block(mid(a, b), axis, cross(r, axis).multiplyScalar(h * 0.5), r.multiplyScalar(w * 0.5), col, t)
  }
  rod(a: V, b: V, r: number, R: number, col: number, n = 8, t = M.Wood, caps = true) {
    const axis = delta(a, b).normalize(),
      s = cross(axis, Math.abs(axis.y) > 0.98 ? Z : Y),
      f = cross(axis, s)
    let lo = plus(a, s, r),
      hi = plus(b, s, R)
    for (let j = 1; j <= n; j++) {
      const d = plus(s.clone().multiplyScalar(Math.cos((j * tau) / n)), f, Math.sin((j * tau) / n))
      const q = plus(a, d, r),
        p = plus(b, d, R)
      if (R > 0) this.quad(hi, lo, q, p, col, t, undefined, a.distanceTo(b), (r * tau) / n)
      else this.tri(lo, q, b, col, t)
      if (caps) {
        this.tri(a, q, lo, col, t, axis.clone().negate())
        if (R > 0) this.tri(b, hi, p, col, t, axis)
      }
      lo = q
      hi = p
    }
  }
  cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    R: number,
    h: number,
    col: number,
    n = 10,
    t = M.Wood,
    caps = true,
  ) {
    this.rod(v(x, y, z), v(x, y + h, z), r, R, col, n, t, caps)
  }
  pipe(points: V[], r: number, c: number, n = 6, t = M.Metal) {
    for (let i = 1; i < points.length; i++) this.rod(points[i - 1], points[i], r, r, c, n, t, false)
  }
  oval(p: V, x: number, y: number, z: number, color: number, t = M.Matte, detail = false, rough = 0, rot = 0) {
    const g = detail ? sphere : ico
    const cr = Math.cos(rot),
      sr = Math.sin(rot)
    const point = (i: number) => {
      let a = g.getX(i),
        b = g.getY(i),
        c = g.getZ(i)
      let r = 1 + rough * Math.sin(11 * a + 23 * b + 36 * c + p.x + 2 * p.z)
      return v(p.x + r * (a * cr * x + c * sr * z), p.y + r * b * y, p.z + r * (c * cr * z - a * sr * x))
    }
    for (let i = 0; i < g.count; i += 3) {
      const a = point(i),
        b = point(i + 1),
        c = point(i + 2)
      this.tri(a, b, c, color, t)
    }
  }
  finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.norm, 3))
    g.setAttribute('pigment', new T.Uint8BufferAttribute(this.color, 4, true))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.coord, 2))
    if (this.treeIds.length) {
      g.setAttribute('treeId', new T.Float32BufferAttribute(this.treeIds, 1))
      this.treeIds = []
    }
    this.pos = []
    this.norm = []
    this.color = []
    this.coord = []
    return g
  }
}
