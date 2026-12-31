/** Original environmental audio; started only from a player gesture. */
export class ShipAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.volume = 0.7;
    this.muted = false;
    this.ready = false;
    this.status = 'idle';
    this.error = null;
    this.channels = {};
    this._startPromise = null;
    this._wantsRunning = false;
    this._zone = {sound: 'deck', outside: 1};
    this._lastMix = '';
  }

  async start() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      this.status = 'unavailable';
      this.error = 'This browser does not support the audio engine.';
      return false;
    }
    if (!this.context) {
      this.context = new AudioContextClass();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      const compressor = this.context.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 12;
      compressor.ratio.value = 2;
      compressor.attack.value = 0.04;
      compressor.release.value = 0.4;
      this.master.connect(compressor);
      compressor.connect(this.context.destination);
    }
    // Resume synchronously in the gesture task, before fetch/decode awaits.
    const resume = this._resumeContext();
    if (this.ready) {
      await resume.catch(() => {});
      this._applyVolume();
      return this.context.state === 'running';
    }
    if (this._startPromise) {
      const pending = this._startPromise;
      await resume.catch(() => {});
      return pending;
    }
    this.status = 'loading';
    this.error = null;
    const pending = this._load().catch(error => {
      this.error = error.message || 'The ambience could not be loaded.';
      this.status = 'unavailable';
      return false;
    }).finally(() => {
      // A failed request may be retried by the next sound control gesture.
      // Keeping the settled failure here would make quiet mode permanent.
      if (this._startPromise === pending) this._startPromise = null;
    });
    this._startPromise = pending;
    await resume.catch(() => {});
    return pending;
  }

  async _load() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let bytes;
    try {
      const response = await fetch(new URL('./assets/ocean.mp3', import.meta.url).href, {signal: controller.signal});
      if (!response.ok) throw Error('Ocean recording unavailable.');
      bytes = await response.arrayBuffer();
    } finally {
      clearTimeout(timeout);
    }
    const buffer = await this.context.decodeAudioData(bytes);
    if (!(buffer.duration > 2)) throw Error('Ocean recording is incomplete.');
    const ctx = this.context;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 65;
    highpass.Q.value = 0.5;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 8500;
    filter.Q.value = 0.5;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(highpass);
    highpass.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(ctx.currentTime + 0.05);
    this.channels.ocean = {source, filter, gain};
    this.ready = true;
    this.error = null;
    this._applyVolume();
    this._lastMix = '';
    this.update(0, this._zone);
    return true;
  }

  setVolume(value) {
    const number = Number(value);
    if (Number.isFinite(number)) this.volume = Math.max(0, Math.min(1, number));
    this._applyVolume();
  }

  setMuted(value) {
    this.muted = Boolean(value);
    this._applyVolume();
  }

  _applyVolume() {
    if (!this.master) return;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.context.currentTime, 0.12);
    if (this.ready) this.status = this.muted || this.volume === 0 ? 'muted' :
      this.context.state === 'suspended' ? 'suspended' : 'playing';
  }

  update(dt, {sound = 'deck', outside = 1} = {}) {
    outside = Number.isFinite(outside) ? Math.max(0, Math.min(1, outside)) : (sound === 'deck' ? 1 : 0);
    this._zone = {sound, outside};
    if (!this.ready) return;
    const key = sound + ':' + outside.toFixed(2);
    if (key === this._lastMix) return;
    this._lastMix = key;
    // The ocean continues through doorways. Change how much gets through
    // the windows without restarting the recording or adding machinery.
    const presets = {
      deck: [0.78, 8500],
      pool: [0.69, 7100],
      lounge: [0.33, 2100],
      cabin: [0.26, 1350],
      machinery: [0.22, 1100]
    };
    const [base, cutoff] = presets[sound] || presets.lounge;
    const open = sound === 'deck' || sound === 'pool' ? 0 : outside;
    const now = this.context.currentTime;
    const {gain, filter} = this.channels.ocean;
    gain.gain.setTargetAtTime(base + open * (0.68 - base), now, 0.8);
    filter.frequency.setTargetAtTime(cutoff + open * (7000 - cutoff), now, 0.8);
  }

  async suspend() {
    this._wantsRunning = false;
    if (this.context && this.context.state !== 'closed') await this.context.suspend().catch(() => {});
    this._applyVolume();
  }

  async _resumeContext() {
    const context = this.context;
    if (!context || context.state === 'closed') return false;
    if (typeof document !== 'undefined' && document.hidden) {
      this._wantsRunning = false;
      await context.suspend().catch(() => {});
      return false;
    }
    this._wantsRunning = true;
    await context.resume().catch(() => {});
    // A pending resume can finish after blur/visibilitychange requested silence.
    if (!this._wantsRunning || (typeof document !== 'undefined' && document.hidden)) {
      await context.suspend().catch(() => {});
    }
    return context.state === 'running';
  }

  async resume() {
    await this._resumeContext();
    this._applyVolume();
  }

  dispose() {
    this._wantsRunning = false;
    Object.values(this.channels).forEach(channel => { try { channel.source.stop(); } catch {} });
    this.context?.close();
    this.channels = {};
    this.ready = false;
    this.status = 'closed';
  }
}
