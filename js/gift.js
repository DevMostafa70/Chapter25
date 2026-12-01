import { CONFIG } from "./config.js";
import { $, announce, sleep } from "./utils.js";

export class GiftController {
  constructor(particles) { this.particles=particles;this.opened=false; }
  init() { $("#gift-box").addEventListener("click",()=>this.open());$("#open-gift").addEventListener("click",()=>this.open()); }
  async open() {
    if(this.opened)return;this.opened=true;
    $("#gift-box").classList.add("is-open");$("#open-gift").disabled=true;
    this.particles.burst({count:50,originY:.45});
    await sleep(CONFIG.motion.giftOpenMs);
    $("#gift-box").hidden=true;$("#open-gift").hidden=true;$("#gift-card").hidden=false;$("#gift-next").hidden=false;
    $("#gift-card").animate?.([{opacity:0,transform:"translateY(20px) scale(.96)"},{opacity:1,transform:"none"}],{duration:650,easing:"cubic-bezier(.2,.7,.2,1)"});
    $("#gift-next button").focus({preventScroll:true});announce(`هدية عيد ميلاد بقيمة ${CONFIG.gift.amount} شيكل`);
  }
  reset(){this.opened=false;$("#gift-box").hidden=false;$("#gift-box").classList.remove("is-open");$("#open-gift").hidden=false;$("#open-gift").disabled=false;$("#gift-card").hidden=true;$("#gift-next").hidden=true;}
}
