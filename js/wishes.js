import { $, reducedMotion, sleep } from "./utils.js";

export class WishesController {
  constructor(journey) { this.journey = journey; this.submitting = false; }
  init() {
    $("#wish-form").addEventListener("submit", (event) => this.submit(event));
    $("#skip-wish").addEventListener("click", () => this.skip());
  }
  async submit(event) {
    event.preventDefault();
    if (this.submitting) return;
    const input = $("#wish-input");
    if (!input.value.trim()) { $("#wish-error").textContent = "اكتبي أمنية صغيرة، أو اختاري التخطي بهدوء."; input.focus(); return; }
    this.submitting = true; $("#wish-error").textContent = "";
    this.createStars();
    input.value = "";
    await sleep(reducedMotion() ? 40 : 1450);
    $("#wish-form").hidden = true; $("#wish-success").hidden = false;
    $("#wish-success button").focus({ preventScroll: true });
    this.submitting = false;
  }
  createStars() {
    const sky = $("#wish-sky");
    const count = reducedMotion() ? 5 : 22;
    for (let i=0;i<count;i++) {
      const star=document.createElement("span");star.className="rising-star";star.style.left=`${8+Math.random()*84}%`;star.style.setProperty("--drift",`${(Math.random()-.5)*7}rem`);star.style.setProperty("--star-duration",`${2+Math.random()*1.8}s`);star.style.animationDelay=`${Math.random()*.65}s`;star.addEventListener("animationend",()=>star.remove(),{once:true});sky.append(star);
    }
  }
  skip() { $("#wish-input").value = ""; this.journey.next(); }
  reset() { this.submitting=false;$("#wish-input").value="";$("#wish-error").textContent="";$("#wish-form").hidden=false;$("#wish-success").hidden=true;$("#wish-sky").querySelectorAll(".rising-star").forEach((node)=>node.remove()); }
}
