/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private oscHigh: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private highFilter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private isInitialized = false;

  constructor() {
    // Lazy initialization happens in play()
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Deep space rumble oscillator 1
      this.osc1 = this.ctx.createOscillator();
      this.osc1.type = 'triangle';
      this.osc1.frequency.setValueAtTime(55, this.ctx.currentTime); // A1 (55Hz)

      // Detuned oscillator 2 for smooth luxury chorus/beating
      this.osc2 = this.ctx.createOscillator();
      this.osc2.type = 'triangle';
      this.osc2.frequency.setValueAtTime(55.3, this.ctx.currentTime); // 55.3Hz

      // Lowpass filter for the rumble (cuts off highs, keeps deep warmth)
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(110, this.ctx.currentTime);
      this.filter.Q.setValueAtTime(1.5, this.ctx.currentTime);

      const rumbleGain = this.ctx.createGain();
      rumbleGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

      this.osc1.connect(this.filter);
      this.osc2.connect(this.filter);
      this.filter.connect(rumbleGain);
      rumbleGain.connect(this.masterGain);

      // High celestial air / shimmer
      this.oscHigh = this.ctx.createOscillator();
      this.oscHigh.type = 'sine';
      this.oscHigh.frequency.setValueAtTime(329.63, this.ctx.currentTime); // E4 (329.63Hz)

      // Bandpass filter centered around 400Hz for whistling cosmic air
      this.highFilter = this.ctx.createBiquadFilter();
      this.highFilter.type = 'bandpass';
      this.highFilter.frequency.setValueAtTime(350, this.ctx.currentTime);
      this.highFilter.Q.setValueAtTime(3, this.ctx.currentTime);

      const highGain = this.ctx.createGain();
      highGain.gain.setValueAtTime(0.012, this.ctx.currentTime); // extremely quiet background shimmer

      this.oscHigh.connect(this.highFilter);
      this.highFilter.connect(highGain);
      highGain.connect(this.masterGain);

      // Slow breathing LFO to filter frequency
      this.lfo = this.ctx.createOscillator();
      this.lfo.frequency.setValueAtTime(0.04, this.ctx.currentTime); // 0.04Hz (very slow, 25 seconds per cycle)
      
      this.lfoGain = this.ctx.createGain();
      this.lfoGain.gain.setValueAtTime(30, this.ctx.currentTime); // modulate cutoff by 30Hz

      this.lfo.connect(this.lfoGain);
      this.lfoGain.connect(this.filter.frequency);

      // Start all sound generators
      this.osc1.start();
      this.osc2.start();
      this.oscHigh.start();
      this.lfo.start();

      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio API is not supported in this browser.', e);
    }
  }

  play() {
    this.init();
    if (this.ctx && this.masterGain) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      // Smooth fade-in of the space drone over 4.5 seconds
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 4.5);
    }
  }

  mute() {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.8);
    }
  }

  unmute() {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 0.8);
    }
  }

  warp() {
    if (this.ctx && this.masterGain && this.osc1 && this.osc2 && this.oscHigh && this.filter) {
      const now = this.ctx.currentTime;
      // Fade out the filter cutoff to open up the high end
      this.filter.frequency.cancelScheduledValues(now);
      this.filter.frequency.exponentialRampToValueAtTime(400, now + 3.0);
      
      // Rise pitch of high sound, representing rapid acceleration through space
      this.oscHigh.frequency.cancelScheduledValues(now);
      this.oscHigh.frequency.exponentialRampToValueAtTime(659.25, now + 3.0); // Rise from E4 to E5
      
      this.osc1.frequency.cancelScheduledValues(now);
      this.osc1.frequency.exponentialRampToValueAtTime(110, now + 3.0); // A1 to A2
      
      this.osc2.frequency.cancelScheduledValues(now);
      this.osc2.frequency.exponentialRampToValueAtTime(110.6, now + 3.0);

      // Increase gain during the warp travel
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.7, now + 2.5);
      // Sudden sweep down to silence at the very end of warp
      this.masterGain.gain.setValueAtTime(0.7, now + 2.8);
      this.masterGain.gain.linearRampToValueAtTime(0.0, now + 3.5);
    }
  }

  decline() {
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      // Fades out into complete silence over 4 seconds on decline
      this.masterGain.gain.linearRampToValueAtTime(0.0, now + 4.0);
    }
  }
}

// Export a single global audio manager
export const ambientAudio = new AmbientAudio();
