import { $, $$, announce } from "./utils.js";

export class CakeController {
  constructor({ particles, audio }) {
    this.particles = particles;
    this.audio = audio;
    this.candles = $$(".candle");
    this.stream = null;
    this.context = null;
    this.frame = null;
    this.blowStarted = 0;
    this.done = false;
  }
  init() {
    this.candles.forEach((candle) => candle.addEventListener("click", () => this.extinguish(candle)));
    $("#mic-button").addEventListener("click", () => this.startMic());
  }
  extinguish(candle) {
    if (this.done || candle.classList.contains("is-out")) return;
    candle.classList.add("is-out");
    candle.disabled = true;
    announce("انطفأت شمعة");
    if (this.candles.every((item) => item.classList.contains("is-out"))) this.complete();
  }
  extinguishAll() { this.candles.forEach((candle) => { candle.classList.add("is-out"); candle.disabled = true; }); this.complete(); }
  complete() {
    if (this.done) return;
    this.done = true;
    this.stopMic();
    $("#cake-success").hidden = false;
    this.particles.burst({ count: 70, originY: .48 });
    announce("كل عام وإنتِ بخير يا منور");
    $("#cake-success button").focus({ preventScroll: true });
  }
  async startMic() {
    const status = $("#mic-status");
    if (!navigator.mediaDevices?.getUserMedia) { status.textContent = "المتصفح لا يدعم الميكروفون هنا. المسّي الشمعات لإطفائها."; return; }
    if (this.stream || this.done) return;
    status.textContent = "بانتظار إذن الميكروفون…";
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false }, video: false });
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioContext();
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = .25;
      const source = this.context.createMediaStreamSource(this.stream);
      source.connect(analyser);
      const timeData = new Float32Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      this.audio.duck(true);
      status.textContent = "انفخي بشكل مستمر باتجاه الميكروفون…";
      const analyze = () => {
        if (!this.stream || this.done) return;
        analyser.getFloatTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);
        let energy = 0;
        for (const value of timeData) energy += value * value;
        const rms = Math.sqrt(energy / timeData.length);
        let total = 0, high = 0;
        for (let i = 0; i < freqData.length; i++) { total += freqData[i]; if (i > freqData.length * .18) high += freqData[i]; }
        const highRatio = total ? high / total : 0;
        const looksLikeBlowing = rms > .045 && highRatio > .48;
        if (looksLikeBlowing) {
          if (!this.blowStarted) this.blowStarted = performance.now();
          if (performance.now() - this.blowStarted > 850) { this.extinguishAll(); return; }
        } else this.blowStarted = 0;
        this.frame = requestAnimationFrame(analyze);
      };
      analyze();
    } catch (error) {
      status.textContent = error?.name === "NotAllowedError" ? "ما في مشكلة — لم يتم السماح بالميكروفون. المسّي كل شمعة لإطفائها." : "تعذر تشغيل الميكروفون. خيار لمس الشمعات جاهز.";
      this.stopMic();
    }
  }
  stopMic() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.context?.close().catch(() => {});
    this.context = null;
    this.blowStarted = 0;
    this.audio.duck(false);
  }
  reset() {
    this.stopMic(); this.done = false;
    this.candles.forEach((candle) => { candle.classList.remove("is-out"); candle.disabled = false; });
    $("#cake-success").hidden = true; $("#mic-status").textContent = "";
  }
}
