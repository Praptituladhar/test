class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(next: boolean) {
    this.muted = next;
  }

  isMuted() {
    return this.muted;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(580, 0.055, 'square', 0.04, 0, 740);
  }

  playStep() {
    this.tone(170, 0.035, 'triangle', 0.03, 0, 120);
  }

  playPickup() {
    this.tone(523.25, 0.08, 'square', 0.05, 0);
    this.tone(659.25, 0.08, 'square', 0.05, 0.07);
    this.tone(783.99, 0.14, 'square', 0.055, 0.14);
  }

  playPortal() {
    this.tone(330, 0.1, 'triangle', 0.05, 0, 660);
    this.tone(440, 0.14, 'triangle', 0.05, 0.08, 880);
  }

  playAttack() {
    this.tone(420, 0.09, 'sawtooth', 0.06, 0, 140);
    this.tone(240, 0.08, 'square', 0.05, 0.05, 90);
  }

  playCrit() {
    this.tone(660, 0.08, 'square', 0.07, 0, 990);
    this.tone(880, 0.1, 'square', 0.07, 0.06, 1320);
    this.tone(300, 0.12, 'sawtooth', 0.06, 0.08, 120);
  }

  playSkill() {
    this.tone(392, 0.07, 'square', 0.055, 0);
    this.tone(523.25, 0.08, 'square', 0.055, 0.06);
    this.tone(783.99, 0.16, 'triangle', 0.065, 0.12, 1046);
  }

  playHeal() {
    this.tone(440, 0.09, 'triangle', 0.06, 0);
    this.tone(554.37, 0.09, 'triangle', 0.06, 0.08);
    this.tone(659.25, 0.16, 'triangle', 0.065, 0.16);
  }

  playShield() {
    this.tone(293.66, 0.08, 'triangle', 0.055, 0);
    this.tone(440, 0.14, 'square', 0.045, 0.06);
  }

  playEnemyHit() {
    this.tone(190, 0.12, 'sawtooth', 0.07, 0, 72);
    this.tone(130, 0.14, 'square', 0.05, 0.04, 60);
  }

  playBossIntro() {
    const notes = [220, 207.65, 196, 185, 293.66];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.25 : 0.09, 'sawtooth', 0.055, idx * 0.09);
    });
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === 3 ? 0.24 : 0.09, 'square', 0.055, idx * 0.085);
    });
  }

  playVictory() {
    const melody = [
      { f: 523.25, d: 0.1, t: 0 },
      { f: 659.25, d: 0.1, t: 0.11 },
      { f: 783.99, d: 0.1, t: 0.22 },
      { f: 1046.5, d: 0.22, t: 0.34 },
      { f: 783.99, d: 0.1, t: 0.58 },
      { f: 1046.5, d: 0.35, t: 0.7 },
    ];
    melody.forEach((m) => this.tone(m.f, m.d, 'square', 0.06, m.t));
  }

  playDefeat() {
    const melody = [
      { f: 392, d: 0.14, t: 0 },
      { f: 349.23, d: 0.14, t: 0.16 },
      { f: 311.13, d: 0.16, t: 0.32 },
      { f: 261.63, d: 0.35, t: 0.5 },
    ];
    melody.forEach((m) => this.tone(m.f, m.d, 'triangle', 0.065, m.t));
  }

  playJump() {
    this.tone(240, 0.14, 'square', 0.055, 0, 620);
  }

  playCoin() {
    this.tone(987.77, 0.07, 'square', 0.055, 0);
    this.tone(1318.51, 0.18, 'square', 0.055, 0.07);
  }

  playStomp() {
    this.tone(360, 0.07, 'square', 0.06, 0, 110);
    this.tone(520, 0.09, 'triangle', 0.05, 0.05, 760);
  }

  playBlockBump() {
    this.tone(180, 0.07, 'triangle', 0.06, 0, 95);
  }

  playFlagpole() {
    const notes = [
      { f: 523.25, d: 0.09, t: 0 },
      { f: 659.25, d: 0.09, t: 0.09 },
      { f: 783.99, d: 0.09, t: 0.18 },
      { f: 1046.5, d: 0.12, t: 0.27 },
      { f: 783.99, d: 0.09, t: 0.42 },
      { f: 1046.5, d: 0.32, t: 0.52 },
    ];
    notes.forEach((n) => this.tone(n.f, n.d, 'square', 0.06, n.t));
  }
}

export const retroAudio = new RetroAudioEngine();
