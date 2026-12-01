import { CONFIG } from "./config.js";
import { $, $$ } from "./utils.js";

export class Countdown {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.timer = null;
    this.completed = false;
  }
  start() {
    this.stop();
    this.completed = false;
    this.tick();
    if (!this.completed) this.timer = window.setInterval(() => this.tick(), 1000);
  }
  tick() {
    const remaining = Math.max(0, Date.parse(CONFIG.birthday.utc) - Date.now());
    const totalSeconds = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };
    $$("#countdown [data-unit]").forEach((node) => {
      const next = String(values[node.dataset.unit]).padStart(2, "0");
      if (node.textContent !== next) { node.textContent = next; node.animate?.([{ opacity: .35, transform: "translateY(-3px)" }, { opacity: 1, transform: "none" }], { duration: 240 }); }
    });
    if (remaining === 0 && !this.completed) {
      this.completed = true;
      this.stop();
      this.onComplete?.();
    }
  }
  stop() { if (this.timer) window.clearInterval(this.timer); this.timer = null; }
}
