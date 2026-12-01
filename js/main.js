import { CONFIG } from "./config.js";
import { $, $$, announce, sleep } from "./utils.js";
import { JourneyController } from "./journey.js";
import { initAuth } from "./auth.js";
import { Countdown } from "./countdown.js";
import { AmbientPiano } from "./audio.js";
import { Particles } from "./particles.js";
import { CakeController } from "./cake.js";
import { WishesController } from "./wishes.js";
import { GiftController } from "./gift.js";

const journey = new JourneyController();
const audio = new AmbientPiano();
const particles = new Particles($("#celebration-canvas"));
const cake = new CakeController({ particles, audio });
const wishes = new WishesController(journey);
const gift = new GiftController(particles);
const countdown = new Countdown(() => journey.current === "countdown" && journey.go("reveal"));

initAuth(journey);audio.init();cake.init();wishes.init();gift.init();

let envelopeOpened = false;
async function openEnvelope() {
  if (envelopeOpened) return;
  envelopeOpened = true;
  $("#envelope-button").classList.add("is-open");
  $("#open-letter").disabled = true;
  $("#envelope-status").textContent = "الرسالة تُفتح…";
  // Audio may remain suspended on strict browsers; the story must never wait for it.
  void audio.start().catch(() => {
    $("#envelope-status").textContent = "يمكنك تشغيل الموسيقى لاحقًا من زر الصوت.";
  });
  await sleep(CONFIG.motion.envelopeOpenMs);
  $("#envelope-status").textContent = "أهلًا بكِ في الحكاية.";
  await sleep(500);
  journey.next();
}
$("#envelope-button").addEventListener("click", openEnvelope);
$("#open-letter").addEventListener("click", openEnvelope);

$("#reveal-letter").addEventListener("click", () => {
  $("#letter-body").classList.add("is-revealed");
  $("#reveal-letter").hidden = true;
  announce("تم إظهار الرسالة كاملة");
});

$("#replay").addEventListener("click", () => journey.replay());

journey.addEventListener("beforechange", ({ detail }) => {
  if (detail.from === "countdown") countdown.stop();
  if (detail.from === "cake") cake.stopMic();
});

journey.addEventListener("change", ({ detail }) => {
  if (detail.to === "countdown") countdown.start();
  if (detail.to === "reveal") particles.burst({ count: 75, originY: .35 });
  if (detail.to === "ending") particles.burst({ count: 36, originY: .15 });
});

journey.addEventListener("replay", () => {
  countdown.stop();particles.clear();cake.reset();wishes.reset();gift.reset();audio.reset();
  envelopeOpened=false;$("#envelope-button").classList.remove("is-open");$("#open-letter").disabled=false;$("#envelope-status").textContent="";
  $("#letter-body").classList.remove("is-revealed");$("#reveal-letter").hidden=false;$("#pin-input").value="";$("#pin-error").textContent="";
});

document.addEventListener("visibilitychange", () => {
  document.body.classList.toggle("is-hidden", document.hidden);
  if (!document.hidden && journey.current === "countdown") countdown.tick();
});

window.addEventListener("pagehide", () => { countdown.stop();cake.stopMic(); });
document.body.addEventListener("animationstart", (event) => { if (document.hidden) event.target.getAnimations?.().forEach((animation)=>animation.pause()); }, true);

journey.init();
if (journey.current === "countdown") countdown.start();

// Keep decorative CSS motion quiet while the tab is hidden.
const style = document.createElement("style");
style.textContent = ".is-hidden *, .is-hidden *::before, .is-hidden *::after{animation-play-state:paused!important}";
document.head.append(style);
