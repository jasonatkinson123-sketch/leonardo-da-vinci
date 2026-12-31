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
    const specs = [
      ['ocean', new URL('./assets/ocean.mp3', import.meta.url).href],
      ['room', new URL('./assets/room.mp3', import.meta.url).href]
    ];
    const results = await Promise.allSettled(specs.map(async ([name, url]) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      let bytes;
      try {
        const response = await fetch(url, {signal: controller.signal});
        if (!response.ok) throw new Error('Ambience asset unavailable.');
        bytes = await response.arrayBuffer();
      } finally {
        clearTimeout(timeout);
      }
      const buffer = await this.context.decodeAudioData(bytes);
      if (!(buffer.duration > 2)) throw new Error('Ambience asset is incomplete.');
      return {name, buffer};
    }));
    const decoded = results.filter(result => result.status === 'fulfilled').map(result => result.value);
    if (!decoded.length) throw new Error('The ocean and room ambience could not be loaded.');
    const startAt = this.context.currentTime + 0.05;
    for (const {name, buffer} of decoded) {
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const highpass = this.context.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = name === 'ocean' ? 65 : 42;
      highpass.Q.value = 0.5;
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = name === 'ocean' ? 8500 : 1500;
      filter.Q.value = 0.5;
      const gain = this.context.createGain();
      gain.gain.value = 0;
      source.connect(highpass);
      highpass.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      source.start(startAt);
      this.channels[name] = {source, filter, gain};
    }
    this.ready = true;
    this.error = decoded.length === specs.length ? null : 'Some ambience could not be loaded.';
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
      this.context.state === 'suspended' ? 'suspended' : this.error ? 'partial' : 'playing';
  }

  update(dt, {sound = 'deck', outside = 1} = {}) {
    outside = Number.isFinite(outside) ? Math.max(0, Math.min(1, outside)) : (sound === 'deck' ? 1 : 0);
    this._zone = {sound, outside};
    if (!this.ready) return;
    const key = sound + ':' + outside.toFixed(2);
    if (key === this._lastMix) return;
    this._lastMix = key;
    const presets = {
      deck: {ocean: 0.78, room: 0.11, cutoff: 8500},
      pool: {ocean: 0.63, room: 0.16, cutoff: 6800},
      lounge: {ocean: 0.18, room: 0.68, cutoff: 1150},
      cabin: {ocean: 0.12, room: 0.54, cutoff: 700},
      machinery: {ocean: 0.08, room: 0.92, cutoff: 550}
    };
    const p = presets[sound] || presets.lounge;
    const interior = sound === 'deck' || sound === 'pool' ? 0 : 1;
    const oceanLevel = p.ocean + interior * outside * (0.68 - p.ocean);
    const roomLevel = p.room * (1 - interior * outside * 0.65);
    const cutoff = p.cutoff + interior * outside * (7000 - p.cutoff);
    const now = this.context.currentTime;
    if (this.channels.ocean) {
      this.channels.ocean.gain.gain.setTargetAtTime(oceanLevel, now, 0.8);
      this.channels.ocean.filter.frequency.setTargetAtTime(cutoff, now, 0.8);
    }
    if (this.channels.room) {
      this.channels.room.gain.gain.setTargetAtTime(roomLevel, now, 1.0);
      this.channels.room.filter.frequency.setTargetAtTime(sound === 'machinery' ? 2400 : sound === 'cabin' ? 1050 : 1700, now, 1.0);
    }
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
