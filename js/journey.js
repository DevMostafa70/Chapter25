import { CONFIG } from "./config.js";
import { $, $$, announce, safeSession, sleep } from "./utils.js";

export class JourneyController extends EventTarget {
  constructor() {
    super();
    this.current = "invitation";
    this.transitioning = false;
    this.store = safeSession();
    this.controls = $(".experience-controls");
  }

  init() {
    $$('[data-next]').forEach((button) => button.addEventListener("click", () => this.next()));
    const saved = this.store.get(CONFIG.storageKey);
    if (saved?.unlocked && CONFIG.sceneOrder.includes(saved.scene)) {
      const targetPassed = Date.now() >= Date.parse(CONFIG.birthday.utc);
      let resumeScene = saved.scene;
      if (!targetPassed && CONFIG.sceneOrder.indexOf(resumeScene) > CONFIG.sceneOrder.indexOf("countdown")) resumeScene = "countdown";
      this.showImmediate(resumeScene);
    } else {
      this.updateProgress("invitation");
    }
  }

  unlock() {
    this.persist({ unlocked: true, scene: "envelope" });
    return this.go("envelope");
  }

  next() {
    const index = CONFIG.sceneOrder.indexOf(this.current);
    const nextScene = CONFIG.sceneOrder[index + 1];
    if (nextScene) return this.go(nextScene);
    return Promise.resolve(false);
  }

  async go(target, { force = false } = {}) {
    if (this.transitioning || target === this.current || !CONFIG.sceneOrder.includes(target)) return false;
    const currentIndex = CONFIG.sceneOrder.indexOf(this.current);
    const targetIndex = CONFIG.sceneOrder.indexOf(target);
    if (!force && targetIndex !== currentIndex + 1) return false;
    if (!force && targetIndex > CONFIG.sceneOrder.indexOf("countdown") && Date.now() < Date.parse(CONFIG.birthday.utc)) return false;

    this.transitioning = true;
    const previous = this.current;
    const outgoing = $(`[data-scene="${previous}"]`);
    const incoming = $(`[data-scene="${target}"]`);
    this.dispatchEvent(new CustomEvent("beforechange", { detail: { from: previous, to: target } }));
    outgoing?.classList.remove("scene--active");
    await sleep(CONFIG.motion.sceneTransitionMs);
    if (outgoing) { outgoing.hidden = true; outgoing.inert = true; }
    if (incoming) { incoming.hidden = false; incoming.inert = false; }
    requestAnimationFrame(() => incoming?.classList.add("scene--active"));
    this.current = target;
    this.persist({ unlocked: true, scene: target });
    this.updateProgress(target);
    window.scrollTo({ top: 0, behavior: "instant" });
    this.transitioning = false;
    await sleep(80);
    const heading = incoming?.querySelector("h1,h2");
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    this.dispatchEvent(new CustomEvent("change", { detail: { from: previous, to: target } }));
    announce(`المشهد ${targetIndex + 1} من 10`);
    return true;
  }

  showImmediate(target) {
    $$('[data-scene]').forEach((scene) => {
      const active = scene.dataset.scene === target;
      scene.hidden = !active;
      scene.inert = !active;
      scene.classList.toggle("scene--active", active);
    });
    this.current = target;
    this.controls.hidden = target === "invitation";
    this.updateProgress(target);
    this.dispatchEvent(new CustomEvent("change", { detail: { from: null, to: target } }));
  }

  updateProgress(scene) {
    const index = CONFIG.sceneOrder.indexOf(scene);
    $("#progress-label").textContent = `${String(index + 1).padStart(2, "0")} / 10`;
    $("#progress-bar").style.width = `${(index + 1) * 10}%`;
    this.controls.hidden = scene === "invitation";
  }

  replay() {
    this.store.remove(CONFIG.storageKey);
    this.showImmediate("invitation");
    this.dispatchEvent(new CustomEvent("replay"));
    announce("بدأت القصة من جديد");
  }

  persist(next) { this.store.set(CONFIG.storageKey, next); }
}
