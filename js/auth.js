import { CONFIG } from "./config.js";
import { $, announce } from "./utils.js";

export function initAuth(journey) {
  const form = $("#pin-form");
  const input = $("#pin-input");
  const error = $("#pin-error");
  let errorIndex = 0;

  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 4);
    form.classList.remove("is-error");
    error.textContent = "";
  });
  input.addEventListener("paste", (event) => {
    const value = event.clipboardData?.getData("text").replace(/\D/g, "").slice(0, 4);
    if (value) { event.preventDefault(); input.value = value; input.dispatchEvent(new Event("input")); }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (input.value === CONFIG.pin) {
      error.textContent = "تم فتح الدعوة.";
      form.classList.remove("is-error");
      announce("أهلًا منور، فُتحت دعوتك");
      await journey.unlock();
      return;
    }
    form.classList.remove("is-error");
    void form.offsetWidth;
    form.classList.add("is-error");
    error.textContent = input.value ? CONFIG.pinErrors[errorIndex++ % CONFIG.pinErrors.length] : "أدخلي الرمز المكوّن من أربع خانات.";
    input.select();
  });
}
