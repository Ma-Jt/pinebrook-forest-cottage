import * as T from 'three'
import { Geo, v, V, plus, rand, resetSeed, clamp } from './geometry'
import { terrain, brook, grass, gravel, wildflowers } from './land'
import { forest, shrubs, Tree } from './forest'
import { buildCottage } from './cottage'
import { buildArbor } from './arbor'
import { yard } from './yard'
import { home, lights, waterY } from './site'
import * as shader from './shaders'
const rgb = (hex: number) => v((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255)
const palettes = [
  {
    sun: v(0.73, 0.644, 0.516),
    fill: v(0.602, 0.662, 0.717),
    sky: 0x7ca6be,
    haze: 0xffeed3,
    mist: 1.86,
    night: 0,
  },
  {
    sun: v(0.868, 0.743, 0.524),
    fill: v(0.596, 0.659, 0.719),
    sky: 0x659bbe,
    haze: 0xffefd1,
    mist: 1.54,
    night: 0,
  },
  {
    sun: v(0.926, 0.479, 0.255),
    fill: v(0.484, 0.496, 0.618),
    sky: 0x686ba3,
    haze: 0xffb777,
    mist: 1.41,
    night: 0.185,
  },
  {
    sun: v(0.215, 0.299, 0.438),
    fill: v(0.211, 0.265, 0.389),
    sky: 0x09132a,
    haze: 0x4d6993,
    mist: 1.31,
    night: 1,
  },
]
function texture() {
  const data = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < data.length; i++) data[i] = rand(0, 256)
  const t = new T.DataTexture(data, 256, 256, T.RGBAFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.minFilter = T.LinearMipmapLinearFilter
  t.magFilter = T.LinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}
function target(w: number, h: number, depth = false) {
  const r = new T.WebGLRenderTarget(w, h)
  if (depth) r.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType)
  return r
}
function radial(smoke = false) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!,
    r = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [t, a] of smoke
    ? [
        [0, 1],
        [0.54, 0.63],
        [1, 0],
      ]
    : [
        [0, 1],
        [0.074, 0.824],
        [0.168, 0.412],
        [0.356, 0.156],
        [0.687, 0.041],
        [1, 0],
      ])
    r.addColorStop(t, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = r
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
export class World {
  renderer: T.WebGLRenderer
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(42, 1, 0.06, 110)
  mirror = new T.PerspectiveCamera()
  house = new T.Group()
  quality = 1
  pixels = 1
  reflectionDirty = true
  shadowDirty = true
  private shadowCamera = new T.OrthographicCamera(-19, 19, 19, -19, 0.55, 88)
  private shadow = target(3072, 3072, true)
  private reflect = target(600, 400)
  private frame = target(2, 2, true)
  private soft = target(2, 2)
  private post = new T.Scene()
  private quadCam = new T.Camera()
  private depthMat = new T.MeshDepthMaterial({ side: T.DoubleSide })
  private blur: T.ShaderMaterial
  private final: T.ShaderMaterial
  private screen: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>
  private smoke: T.Sprite[] = []
  private effects = new T.Group()
  private haloes: T.Sprite[] = []
  private bulbs: V[] = []
  private motes!: T.Points<T.BufferGeometry, T.PointsMaterial>
  private prevTime = -10
  private lastCam = new T.Matrix4()
  readonly lightDir = v(-0.814, 1.27, 0.641).normalize()
  focus = v(0, 2.3, 1.5)
  private trees: Tree[] = []
  private fadeValues = new Uint8Array(4096).fill(255)
  private treeFade = new T.DataTexture(this.fadeValues, 64, 64, T.RedFormat)
  private fadeInit = true
  readonly u = {
    treeFade: { value: this.treeFade },
    fogOffset: { value: 0 },
    time: { value: 0 },
    sunDir: { value: this.lightDir },
    sunColor: { value: palettes[1].sun.clone() },
    fillColor: { value: palettes[1].fill.clone() },
    haze: { value: rgb(palettes[1].haze) },
    zenith: { value: rgb(palettes[1].sky) },
    night: { value: 0 },
    mist: { value: palettes[1].mist },
    grain: { value: texture() },
    shadowBuffer: { value: this.shadow.depthTexture },
    pixelShadow: { value: 1 / this.shadow.width },
    shadowMatrix: { value: new T.Matrix4() },
    homeOn: { value: 1 },
    lampOn: { value: 1 },
    houseBulbs: { value: this.bulbs },
    homeScale: { value: 1 },
    oil: { value: lights.oil },
    reflected: { value: this.reflect.texture },
    reflectionPass: { value: 0 },
    reflectedMatrix: { value: new T.Matrix4() },
  }
  totalTriangles = 0
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    })
    this.renderer.info.autoReset = false
    const low = matchMedia('(pointer:coarse) and (max-width: 950px)').matches
    if (low) {
      this.shadow.setSize(2048, 2048)
      this.u.pixelShadow.value = 1 / 2048
    }
    this.frame.samples = low ? 0 : Math.min(4, this.renderer.capabilities.maxSamples)
    this.scene.background = new T.Color(0.75, 0.801, 0.81)
    const uniforms = {
      image: { value: this.frame.texture },
      zTex: { value: this.frame.depthTexture },
      soft: { value: this.soft.texture },
      shadowBuffer: this.u.shadowBuffer,
      shadowMatrix: this.u.shadowMatrix,
      invVP: { value: new T.Matrix4() },
      eye: { value: this.camera.position },
      sunColor: this.u.sunColor,
      pixel: { value: new T.Vector2() },
      aspect: { value: 1 },
      fogOffset: this.u.fogOffset,
      night: this.u.night,
      quality: { value: 1 },
    }
    const screenMat = (fragmentShader: string) =>
      new T.ShaderMaterial({
        uniforms,
        vertexShader: shader.screenV,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
      })
    this.blur = screenMat(shader.blurF)
    this.final = screenMat(shader.screenF)
    this.screen = new T.Mesh(new T.PlaneGeometry(2, 2), this.final)
    this.screen.frustumCulled = false
    this.post.add(this.screen)
    this.soft.depthBuffer = false
    this.resize()
  }
  build() {
    resetSeed(9275412)
    const mat = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: shader.worldVertex,
      fragmentShader: shader.worldFragment,
      side: T.DoubleSide,
    })
    const treeMat = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: shader.worldVertex,
      fragmentShader: shader.worldFragment,
      side: T.DoubleSide,
      defines: { FOREST: 1 },
    })
    const crystal = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: shader.worldVertex,
      fragmentShader: shader.worldFragment,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    })
    const sky = new T.Mesh(
      new T.SphereGeometry(60, 16, 10),
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader: shader.skyVertex,
        fragmentShader: shader.skyFragment,
        side: T.BackSide,
        depthWrite: false,
      }),
    )
    sky.frustumCulled = false
    sky.renderOrder = 15
    sky.layers.set(2)
    this.scene.add(sky)
    this.camera.layers.enable(2)
    this.camera.layers.enable(1)
    this.mirror.layers.enable(2)
    this.shadowCamera.layers.disableAll()
    this.shadowCamera.layers.enable(0)
    const add = (g: Geo, name: string, group: T.Object3D = this.scene, material = mat, layer = 0) => {
      const m = new T.Mesh(g.finish(), material)
      m.layers.set(layer)
      m.name = name
      group.add(m)
      this.totalTriangles += m.geometry.attributes.position.count / 3
      return m
    }
    const g = new Geo(),
      glass = new Geo()
    terrain(g)
    add(g, 'meadow')
    resetSeed(2545595926)
    buildCottage(g, glass)
    add(g, 'timber cottage', this.house)
    add(glass, 'bay window', this.house, crystal, 1)
    this.scene.add(this.house)
    resetSeed(1569216525)
    buildArbor(g, glass)
    add(g, 'arbor')
    add(glass, 'oil-lamp chimney', this.effects, crystal, 1)
    this.u.oil.value = lights.oil
    resetSeed(486728659)
    yard(g)
    add(g, 'yard')
    resetSeed(3278117135)
    gravel(g)
    add(g, 'stones')
    resetSeed(1393254404)
    wildflowers(g)
    add(g, 'garden', this.scene, mat, 1)
    for (let i = 0; i < 3; i++) {
      grass(g, 16400)
      add(g, 'blades', this.scene, mat, 1)
    }
    shrubs(g, 294)
    add(g, 'shrubs')
    resetSeed(3568995498)
    forest(this.trees, (batch, level) => add(batch, 'trees ' + level, this.scene, treeMat, level > 0 ? 2 : 0))
    brook(g)
    const waterMat = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: shader.waterVertex,
      fragmentShader: shader.waterFragment,
      side: T.DoubleSide,
    })
    add(g, 'water', this.scene, waterMat, 1)
    this.createEffects()
    this.placeHouse(home, 1)
    this.scene.add(this.effects)
    this.shadowCamera.position.copy(this.lightDir).multiplyScalar(43)
    this.shadowCamera.lookAt(0, 0, 0)
    this.shadowCamera.updateMatrixWorld()
    this.u.shadowMatrix.value.multiplyMatrices(
      this.shadowCamera.projectionMatrix,
      this.shadowCamera.matrixWorldInverse,
    )
  }
  placeHouse(p: V, scale: number, rotation = 0) {
    this.house.position.copy(p)
    this.house.scale.setScalar(scale)
    this.house.rotation.y = rotation
    this.house.updateMatrixWorld(true)
    this.u.homeScale.value = scale
    this.bulbs.length = 0
    for (const q of lights.points) this.bulbs.push(this.house.localToWorld(q.clone()))
    this.shadowDirty = true
    this.reflectionDirty = true
  }
  private createEffects() {
    const map = radial(),
      cloud = radial(true)
    const sprite = (tex: T.Texture, c: number, additive: boolean) => {
      const s = new T.Sprite(
        new T.SpriteMaterial({
          map: tex,
          color: c,
          transparent: true,
          blending: additive ? T.AdditiveBlending : T.NormalBlending,
          depthWrite: false,
        }),
      )
      s.layers.set(1)
      return s
    }
    for (const glow of lights.glows) {
      const s = sprite(map, 0xffad54, true)
      s.scale.setScalar(glow.size)
      s.position.copy(glow.p)
      ;(glow.group === 'oil' ? this.effects : this.house).add(s)
      this.haloes.push(s)
    }
    for (let i = 0; i < 19; i++) {
      const s = sprite(cloud, 0xf6ead8, false)
      this.smoke.push(s)
      this.house.add(s)
    }
    const p = Float32Array.from({ length: 190 * 3 }, (_, i) =>
      i % 3 === 1 ? rand(0.256, 5.73) : rand(-12, 13),
    )
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.BufferAttribute(p, 3))
    this.motes = new T.Points(
      geom,
      new T.PointsMaterial({
        color: 0xffe692,
        size: 0.069,
        transparent: true,
        opacity: 0.73,
        map: map,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    this.motes.layers.set(1)
    this.effects.add(this.motes)
  }
  resize() {
    const w = innerWidth,
      h = innerHeight
    this.pixels = Math.max(0.54, Math.min(devicePixelRatio, 1.65, Math.sqrt(3060000 / (w * h))) * this.quality)
    this.renderer.setPixelRatio(this.pixels)
    this.renderer.setSize(w, h, false)
    const p = Math.floor(w * this.pixels),
      q = Math.floor(h * this.pixels)
    this.frame.setSize(p, q)
    this.soft.setSize(Math.ceil(p / 4), Math.ceil(q / 4))
    this.reflect.setSize(Math.max(160, Math.floor(p * 0.428)), Math.max(128, Math.floor(q * 0.428)))
    this.final.uniforms.pixel.value.set(1 / p, 1 / q)
    this.final.uniforms.aspect.value = w / h
    this.final.uniforms.quality.value = this.quality < 0.69 ? 0 : 1
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.reflectionDirty = true
  }
  private openView(dt: number) {
    // Fade each tree to a settled, opaque state. Camera movement cannot leave half-transparent crowns.
    const eye = this.camera.position,
      t = this.focus,
      dx = eye.x - t.x,
      dz = eye.z - t.z,
      r = Math.max(0.01, Math.hypot(dx, dz))
    const vx = dx / r,
      vz = dz / r
    const corridor = clamp(r * 0.327, 1.42, 5.37) + clamp((r - 22) * 0.328, 0, 2.83)
    const step = this.fadeInit ? 255 : Math.max(1, Math.ceil(dt * 1200))
    let changed = this.fadeInit
    for (let i = 0; i < this.trees.length; i++) {
      const { root: p, h, radius } = this.trees[i]
      const d = (p.x - t.x) * vx + (p.z - t.z) * vz
      const side = Math.abs((t.x - p.x) * vz + (p.z - t.z) * vx)
      const nearLens =
        (eye.x - p.x) ** 2 + (eye.z - p.z) ** 2 < (radius + 1.24) ** 2 && eye.y < p.y + h * 1.25 + 1.3
      const inFront =
        nearLens ||
        (d > 1.05 &&
          d < r + radius + 1.47 &&
          side < corridor + Math.max(h * 0.216, radius * 0.59) &&
          t.y + (eye.y - t.y) * clamp(d / r) < p.y + h + 1.63)
      const old = this.fadeValues[i]
      this.fadeValues[i] = clamp(old + (inFront ? -step : step), 0, 255)
      changed ||= this.fadeValues[i] !== old
    }
    if (changed) {
      this.treeFade.needsUpdate = true
      this.reflectionDirty = true
    }
    this.fadeInit = false
    this.u.fogOffset.value = Math.max(0, eye.distanceTo(t) - 21.06)
  }
  update(time: number, dt: number, sky: number, house: number, lamp: number) {
    this.openView(dt)
    const u = this.u,
      b = palettes[sky],
      k = 1 - Math.exp(-dt * 3.4)
    if (u.haze.value.distanceTo(rgb(b.haze)) > 0.009) this.reflectionDirty = true
    u.time.value = time
    u.sunColor.value.lerp(b.sun, k)
    u.fillColor.value.lerp(b.fill, k)
    u.haze.value.lerp(rgb(b.haze), k)
    u.zenith.value.lerp(rgb(b.sky), k)
    u.mist.value += (b.mist - u.mist.value) * k
    u.night.value += (b.night - u.night.value) * k
    const flutter = 0.981 + 0.016 * Math.sin(time * 13) + 0.011 * Math.sin(time * 7.4)
    if (Math.abs(u.homeOn.value - house) > 0.006 || Math.abs(u.lampOn.value - lamp * flutter) > 0.047)
      this.reflectionDirty = true
    u.homeOn.value = house
    u.lampOn.value = lamp * flutter
    this.haloes.forEach((s, i) => {
      const g = lights.glows[i]
      s.material.opacity = (g.group === 'home' ? house : lamp * flutter) * g.power
      s.visible = s.material.opacity > 0.001
    })
    this.smoke.forEach((s, i) => {
      const f = (time * 0.129 + i / this.smoke.length) % 1
      s.position.copy(lights.smoke).add(v(2.494 * f * f + 0.156 * Math.sin(f * 11 + time), f * 4.27, -f * f))
      s.scale.setScalar(0.426 + 1.87 * f)
      s.material.opacity = 0.349 * (1 - f) ** 1.64 * (1 - 0.79 * u.night.value)
    })
    this.motes.position.set(
      Math.sin(time * 0.263) * 0.586,
      Math.sin(time * 0.659) * 0.167,
      Math.cos(time * 0.425) * 0.53,
    )
    this.motes.material.size = 0.078 + 0.163 * u.night.value
    this.motes.material.opacity = 0.658 + Math.sin(time * 2.46) * 0.181
  }
  private reflectScene() {
    const cam = this.camera,
      m = this.mirror
    const d = cam.getWorldDirection(v())
    d.y = -d.y
    m.position.copy(cam.position)
    m.position.y = 2 * waterY - cam.position.y
    m.up.copy(cam.up)
    m.up.y *= -1
    m.lookAt(plus(m.position, d))
    m.projectionMatrix.copy(cam.projectionMatrix)
    m.updateMatrixWorld()
    this.u.reflectedMatrix.value.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse)
    this.u.reflectionPass.value = 1
    this.renderer.setRenderTarget(this.reflect)
    this.renderer.render(this.scene, m)
    this.u.reflectionPass.value = 0
    this.lastCam.copy(cam.matrixWorld)
  }
  draw() {
    const r = this.renderer
    r.info.reset()
    if (this.shadowDirty) {
      this.scene.overrideMaterial = this.depthMat
      r.setRenderTarget(this.shadow)
      r.render(this.scene, this.shadowCamera)
      this.scene.overrideMaterial = null
      this.shadowDirty = false
    }
    this.camera.updateMatrixWorld()
    const elapsed = this.u.time.value - this.prevTime
    if (this.reflectionDirty || !this.lastCam.equals(this.camera.matrixWorld) || elapsed > 0.77) {
      this.reflectScene()
      this.reflectionDirty = false
      this.prevTime = this.u.time.value
    }
    r.setRenderTarget(this.frame)
    r.render(this.scene, this.camera)
    this.blur.uniforms.invVP.value.multiplyMatrices(
      this.camera.matrixWorld,
      this.camera.projectionMatrixInverse,
    )
    this.screen.material = this.blur
    r.setRenderTarget(this.soft)
    r.render(this.post, this.quadCam)
    this.screen.material = this.final
    r.setRenderTarget(null)
    r.render(this.post, this.quadCam)
  }
}
