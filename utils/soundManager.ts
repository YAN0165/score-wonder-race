class SoundManager {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;
  private isInitialized: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = 0.3;
    }
  }

  async initialize() {
    if (!this.audioContext) return;
    if (this.isInitialized) return;
    
    try {
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
    }
  }

  private ensureContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  playWhoosh() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain!);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.15);
  }

  playTick() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain!);

    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);

    gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.05);
  }

  playClick() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain!);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.05);

    gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.08);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.08);
  }

  playCheer() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const duration = 1.5;
    const now = this.audioContext.currentTime;

    for (let i = 0; i < 5; i++) {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.masterGain!);

      oscillator.type = 'sine';
      const baseFreq = 400 + Math.random() * 200;
      oscillator.frequency.setValueAtTime(baseFreq, now + i * 0.1);
      oscillator.frequency.linearRampToValueAtTime(baseFreq * 1.5, now + i * 0.1 + 0.1);

      gainNode.gain.setValueAtTime(0.15, now + i * 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);

      oscillator.start(now + i * 0.1);
      oscillator.stop(now + i * 0.1 + 0.3);
    }
  }

  playApplause() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const duration = 2;
    const now = this.audioContext.currentTime;

    for (let i = 0; i < 20; i++) {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.masterGain!);

      oscillator.type = 'triangle';
      const freq = 100 + Math.random() * 300;
      oscillator.frequency.setValueAtTime(freq, now + Math.random() * duration);

      gainNode.gain.setValueAtTime(0.05, now + Math.random() * duration);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + Math.random() * duration + 0.1);

      const startTime = now + Math.random() * duration;
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.15);
    }
  }

  playFirework() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const now = this.audioContext.currentTime;

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const oscillator = this.audioContext!.createOscillator();
        const gainNode = this.audioContext!.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain!);

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, this.audioContext!.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(2000, this.audioContext!.currentTime + 0.3);

        gainNode.gain.setValueAtTime(0.2, this.audioContext!.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.3);

        oscillator.start(this.audioContext!.currentTime);
        oscillator.stop(this.audioContext!.currentTime + 0.3);
      }, i * 200);
    }
  }

  playVictory() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const now = this.audioContext.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.50];

    melody.forEach((freq, i) => {
      const oscillator = this.audioContext!.createOscillator();
      const gainNode = this.audioContext!.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.masterGain!);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, now + i * 0.2);

      gainNode.gain.setValueAtTime(0.2, now + i * 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + i * 0.2 + 0.3);

      oscillator.start(now + i * 0.2);
      oscillator.stop(now + i * 0.2 + 0.3);
    });
  }

  playBonk() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const now = this.audioContext.currentTime;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain!);

    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(200, now);
    oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.15);

    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    oscillator.start(now);
    oscillator.stop(now + 0.15);
  }

  playOink() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const now = this.audioContext.currentTime;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain!);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(300, now);
    oscillator.frequency.setValueAtTime(250, now + 0.05);
    oscillator.frequency.setValueAtTime(300, now + 0.1);

    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    oscillator.start(now);
    oscillator.stop(now + 0.15);
  }

  playEngine() {
    this.ensureContext();
    if (!this.audioContext || this.isMuted) return;

    const now = this.audioContext.currentTime;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain!);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(80, now);
    oscillator.frequency.linearRampToValueAtTime(120, now + 0.1);
    oscillator.frequency.linearRampToValueAtTime(80, now + 0.2);

    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    oscillator.start(now);
    oscillator.stop(now + 0.2);
  }

  playCelebration() {
    this.playVictory();
    setTimeout(() => this.playCheer(), 400);
    setTimeout(() => this.playApplause(), 600);
    setTimeout(() => this.playFirework(), 800);
  }

  setVolume(volume: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.3;
    }
    return this.isMuted;
  }

  getMuted() {
    return this.isMuted;
  }
}

export const soundManager = new SoundManager();
