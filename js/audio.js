import { CONFIG } from "./config.js";
import { $ } from "./utils.js";

export class AmbientPiano {
  constructor() {
    this.context = null;
    this.master = null;
    this.timer = null;
    this.playing = false;
    this.muted = false;
    this.step = 0;
    this.button = $("#audio-toggle");
    this.chords = [[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
  }
  init() { this.button.addEventListener("click", () => this.toggle()); }
  async start() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) { this.button.hidden = true; return; }
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.context.destination);
    }
    await this.context.resume();
    if (!this.playing) {
      this.playing = true;
      this.scheduleChord();
      this.timer = window.setInterval(() => this.scheduleChord(), CONFIG.audio.tempoMs);
    }
    this.setGain(this.muted ? 0 : CONFIG.audio.masterVolume, .8);
    this.syncButton();
  }
  scheduleChord() {
    if (!this.context || this.context.state !== "running" || this.muted) return;
    const now = this.context.currentTime;
    const chord = this.chords[this.step++ % this.chords.length];
    chord.forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const filter = this.context.createBiquadFilter();
      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency * (index === 2 ? 2 : 1);
      filter.type = "lowpass"; filter.frequency.value = 1450;
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(index === 0 ? .16 : .07, now + .035 + index * .025);
      gain.gain.exponentialRampToValueAtTime(.0001, now + 2.5);
      oscillator.connect(filter); filter.connect(gain); gain.connect(this.master);
      oscillator.start(now + index * .045); oscillator.stop(now + 2.7);
    });
  }
  toggle() { this.muted = !this.muted; if (!this.playing) return this.start(); this.setGain(this.muted ? 0 : CONFIG.audio.masterVolume, .45); this.syncButton(); }
  duck(active) { if (!this.playing || this.muted) return; this.setGain(active ? CONFIG.audio.duckVolume : CONFIG.audio.masterVolume, .35); }
  setGain(value, seconds) { if (!this.master || !this.context) return; this.master.gain.cancelScheduledValues(this.context.currentTime); this.master.gain.linearRampToValueAtTime(value, this.context.currentTime + seconds); }
  syncButton() { const active = this.playing && !this.muted; this.button.classList.toggle("is-playing", active); this.button.setAttribute("aria-pressed", String(active)); this.button.setAttribute("aria-label", active ? "كتم الموسيقى" : "تشغيل الموسيقى"); }
  reset() { this.muted = false; if (this.playing) this.setGain(CONFIG.audio.masterVolume, .4); this.syncButton(); }
}
