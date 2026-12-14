// A quiet, local Web Audio soundscape. No playback or audio load before user input.
export class BrookAudio {
  private ctx?: AudioContext
  private master?: GainNode
  private birdTimer = 0
  private stopTimer = 0
  on = false
  night = false
  private setup() {
    const ctx = (this.ctx = new AudioContext())
    const master = (this.master = ctx.createGain())
    master.gain.value = 0
    master.connect(ctx.destination)
    const noise = ctx.createBuffer(2, ctx.sampleRate * 6, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const s = noise.getChannelData(c)
      for (let i = 0; i < s.length; i++) s[i] = Math.random() * 2 - 1
    }
    for (const [freq, amp, q, speed] of [
      [360, 0.129, 0.783, 0.18],
      [1930, 0.041, 1.73, 0.47],
      [5600, 0.019, 2.14, 0.35],
      [125, 0.213, 0.44, 0.097],
    ]) {
      const s = ctx.createBufferSource(),
        f = ctx.createBiquadFilter(),
        g = ctx.createGain()
      s.buffer = noise
      s.loop = true
      f.type = 'bandpass'
      f.frequency.value = freq
      f.Q.value = q
      g.gain.value = amp
      const lfo = ctx.createOscillator(),
        amount = ctx.createGain()
      lfo.frequency.value = speed
      amount.gain.value = amp * 0.247
      lfo.connect(amount)
      amount.connect(g.gain)
      lfo.start()
      s.connect(f)
      f.connect(g)
      g.connect(master)
      s.start(0, Math.random() * 6)
    }
  }
  private chirps = () => {
    if (!this.on) return
    const ctx = this.ctx!,
      m = this.master!,
      base = this.night ? 3400 : 1790 + Math.random() * 670
    const side = ctx.createStereoPanner()
    side.pan.value = Math.random() * 1.5 - 0.75
    side.connect(m)
    const count = this.night ? 5 : Math.round(2 + Math.random() * 2)
    for (let i = 0; i < count; i++) {
      const s = ctx.createOscillator(),
        g = ctx.createGain()
      const t = ctx.currentTime + i * (this.night ? 0.078 : 0.195),
        T = this.night ? 0.046 : 0.156
      const f = this.night ? base : base + i * 147
      s.frequency.setValueAtTime(f, t)
      s.frequency.exponentialRampToValueAtTime(f * (this.night ? 1.07 : 1.35), t + T * 0.42)
      s.frequency.exponentialRampToValueAtTime(f * 0.95, t + T)
      g.gain.setValueAtTime(0.00001, t)
      g.gain.exponentialRampToValueAtTime(this.night ? 0.004 : 0.009, t + 0.016)
      g.gain.exponentialRampToValueAtTime(0.00001, t + T)
      s.connect(g)
      g.connect(side)
      s.start(t)
      s.stop(t + T + 0.01)
    }
    this.birdTimer = window.setTimeout(this.chirps, (this.night ? 1830 : 3600) + Math.random() * 3800)
  }
  async set(on: boolean) {
    if (!this.ctx && on) this.setup()
    if (!this.ctx) return
    clearTimeout(this.birdTimer)
    clearTimeout(this.stopTimer)
    this.on = on
    if (on) await this.ctx.resume()
    const ctx = this.ctx,
      gain = this.master!.gain
    gain.cancelScheduledValues(ctx.currentTime)
    gain.setTargetAtTime(this.on ? 0.67 : 0, ctx.currentTime, 0.156)
    if (this.on) this.birdTimer = window.setTimeout(this.chirps, 1120)
    else
      this.stopTimer = window.setTimeout(() => {
        void ctx.suspend()
      }, 760)
  }
  visible(active: boolean) {
    if (!this.ctx || !this.on) return
    if (active) void this.ctx.resume()
    else void this.ctx.suspend()
  }
}
