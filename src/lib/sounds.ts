
class SoundService {
  private context: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private init() {
    if (!this.context) {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.createNoiseBuffer();
    }
  }

  private createNoiseBuffer() {
    if (!this.context) return;
    const bufferSize = 2 * this.context.sampleRate;
    const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  private async resume() {
    this.init();
    if (this.context?.state === 'suspended') {
      await this.context.resume();
    }
  }

  async playGlitch() {
    await this.resume();
    if (!this.context || !this.noiseBuffer) return;

    const now = this.context.currentTime;
    
    // Create multiple short bursts
    for (let i = 0; i < 3; i++) {
      const burstTime = now + (i * 0.03);
      const source = this.context.createBufferSource();
      const filter = this.context.createBiquadFilter();
      const gain = this.context.createGain();

      source.buffer = this.noiseBuffer;
      source.playbackRate.setValueAtTime(0.2 + Math.random() * 2, burstTime);
      
      filter.type = i % 2 === 0 ? 'bandpass' : 'highpass';
      filter.frequency.setValueAtTime(500 + Math.random() * 5000, burstTime);
      filter.Q.setValueAtTime(20, burstTime);

      gain.gain.setValueAtTime(0, burstTime);
      gain.gain.linearRampToValueAtTime(0.08, burstTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, burstTime + 0.04);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.context.destination);

      source.start(burstTime, Math.random() * 2);
      source.stop(burstTime + 0.05);

      // Add a square wave pop for each burst
      const osc = this.context.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(100 + Math.random() * 800, burstTime);
      const oscGain = this.context.createGain();
      oscGain.gain.setValueAtTime(0.01, burstTime);
      oscGain.gain.linearRampToValueAtTime(0, burstTime + 0.02);
      osc.connect(oscGain);
      oscGain.connect(this.context.destination);
      osc.start(burstTime);
      osc.stop(burstTime + 0.02);
    }
  }

  async playNavigation(index: number) {
    await this.resume();
    if (!this.context) return;

    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    // Frequency based on index to differentiate buttons
    const baseFreq = 440 + (index * 110);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.08);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.context.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  async playSlide() {
    await this.resume();
    if (!this.context) return;

    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(880, now + 0.3);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.1);
    gain.gain.linearRampToValueAtTime(0, now + 0.3);

    osc.connect(gain);
    gain.connect(this.context.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  async playPop() {
    await this.resume();
    if (!this.context) return;

    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.context.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  async playFade() {
    await this.resume();
    if (!this.context || !this.noiseBuffer) return;

    const now = this.context.currentTime;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    const filter = this.context.createBiquadFilter();

    source.buffer = this.noiseBuffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.linearRampToValueAtTime(100, now + 0.5);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.5);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.context.destination);

    source.start(now);
    source.stop(now + 0.5);
  }

  async playClick() {
    await this.playGlitch();
  }

  async playHover() {
    await this.resume();
    if (!this.context) return;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.context.currentTime);
    osc.frequency.linearRampToValueAtTime(550, this.context.currentTime + 0.05);
    gain.gain.setValueAtTime(0.02, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.context.destination);
    osc.start();
    osc.stop(this.context.currentTime + 0.05);
  }

  async playIntro() {
    await this.resume();
    if (!this.context) return;
    const now = this.context.currentTime;
    
    // Deeper complex intro
    const osc1 = this.context.createOscillator();
    const gain1 = this.context.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, now);
    osc1.frequency.linearRampToValueAtTime(110, now + 2);
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.1, now + 1);
    gain1.gain.linearRampToValueAtTime(0, now + 2);
    osc1.connect(gain1);
    gain1.connect(this.context.destination);
    osc1.start(now);
    osc1.stop(now + 2);

    // Glitchy burst in middle
    setTimeout(() => this.playGlitch(), 500);
    setTimeout(() => this.playGlitch(), 700);
  }
}

export const sounds = new SoundService();
