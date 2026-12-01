export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function announce(message) {
  const region = $("#live-region");
  if (!region) return;
  region.textContent = "";
  window.setTimeout(() => { region.textContent = message; }, 30);
}

export function safeSession() {
  return {
    get(key) {
      try { return JSON.parse(sessionStorage.getItem(key) || "null"); } catch { return null; }
    },
    set(key, value) {
      try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* session persistence is optional */ }
    },
    remove(key) {
      try { sessionStorage.removeItem(key); } catch { /* no-op */ }
    }
  };
}

export function oncePerFrame(callback) {
  let queued = false;
  return (...args) => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; callback(...args); });
  };
}
