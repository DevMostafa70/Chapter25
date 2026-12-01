import { writeFile } from "node:fs/promises";

const pages = await fetch("http://127.0.0.1:9222/json").then((response) => response.json());
const page = pages.find((item) => item.type === "page" && item.url.includes("127.0.0.1:8000")) || pages.find((item) => item.type === "page");
if (!page) throw new Error("No browser page found");

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
let sequence = 0;
const pending = new Map();
const consoleErrors = [];
const networkErrors = [];
socket.addEventListener("message", ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id); pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
  }
  if (message.method === "Runtime.exceptionThrown") consoleErrors.push(message.params.exceptionDetails.text);
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") consoleErrors.push(message.params.entry.text);
  if (message.method === "Network.loadingFailed" && !message.params.canceled) networkErrors.push(message.params.errorText);
});
function send(method, params = {}) {
  const id = ++sequence;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}
async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitFor(expression, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) { if (await evaluate(expression)) return; await delay(100); }
  throw new Error(`Timed out: ${expression}`);
}
async function screenshot(name) {
  const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  await writeFile(`docs/screenshots/${name}.png`, Buffer.from(data, "base64"));
}
function assert(condition, message) { if (!condition) throw new Error(message); }
async function assertNoOverflow(label) {
  const overflow = await evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth");
  assert(!overflow, `Horizontal overflow detected: ${label}`);
}

await Promise.all([send("Page.enable"), send("Runtime.enable"), send("Network.enable"), send("Log.enable")]);
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await evaluate("sessionStorage.clear();localStorage.clear()");
await send("Page.reload", { ignoreCache: true });
await waitFor("document.readyState === 'complete' && !!document.querySelector('#pin-form')");
consoleErrors.length = 0;
networkErrors.length = 0;
await assertNoOverflow("invitation mobile");
await screenshot("01-invitation-mobile");

await evaluate("document.querySelector('#pin-form').requestSubmit()");
assert((await evaluate("document.querySelector('#pin-error').textContent.length")) > 0, "Empty PIN error missing");
await evaluate("document.querySelector('#pin-input').value='0000';document.querySelector('#pin-form').requestSubmit()");
assert((await evaluate("document.querySelector('#pin-form').classList.contains('is-error')")), "Wrong PIN shake state missing");
await evaluate("const i=document.querySelector('#pin-input');const d=new DataTransfer();d.setData('text/plain','3011');i.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}));document.querySelector('#pin-form').requestSubmit()");
await waitFor("!document.querySelector('[data-scene=envelope]').hidden");
await evaluate("document.querySelector('#open-letter').click()");
await waitFor("!document.querySelector('[data-scene=countdown]').hidden", 7000);
assert((await evaluate("document.querySelector('[data-unit=seconds]').textContent")) !== "", "Countdown did not render");
await assertNoOverflow("countdown mobile");

const timeOverride = `(() => { const RealDate = Date; const fixed = new RealDate('2026-11-30T00:05:00Z').valueOf(); class MockDate extends RealDate { constructor(...args){ super(...(args.length ? args : [fixed])); } static now(){ return fixed; } } window.Date = MockDate; })()`;
await send("Page.addScriptToEvaluateOnNewDocument", { source: timeOverride });
await send("Page.reload", { ignoreCache: true });
await waitFor("!document.querySelector('[data-scene=reveal]').hidden", 7000);
await delay(1000);
await assertNoOverflow("reveal mobile");
await screenshot("04-reveal-mobile");

await evaluate("document.querySelector('[data-scene=reveal] [data-next]').click()");
await waitFor("!document.querySelector('[data-scene=prescription]').hidden");
await delay(1000);
await assertNoOverflow("prescription mobile");
await screenshot("05-prescription-mobile");
await evaluate("document.querySelector('[data-scene=prescription] [data-next]').click()");
await waitFor("!document.querySelector('[data-scene=cake]').hidden");
await delay(750);
await assertNoOverflow("cake mobile");
await evaluate("document.querySelectorAll('.candle').forEach(c=>c.click())");
await waitFor("!document.querySelector('#cake-success').hidden");
assert((await evaluate("document.querySelectorAll('.candle.is-out').length")) === 3, "Touch candle fallback failed");
await screenshot("06-cake-mobile");
await evaluate("document.querySelector('#cake-success [data-next]').click()");
await waitFor("!document.querySelector('[data-scene=letter]').hidden");
await assertNoOverflow("letter mobile");
await evaluate("document.querySelector('#reveal-letter').click()");
assert((await evaluate("document.querySelector('#letter-body').classList.contains('is-revealed')")), "Full letter reveal failed");
await evaluate("document.querySelector('[data-scene=letter] [data-next]').click()");
await waitFor("!document.querySelector('[data-scene=wishes]').hidden");
await assertNoOverflow("wishes mobile");
await evaluate("document.querySelector('#wish-form').requestSubmit()");
assert((await evaluate("document.querySelector('#wish-error').textContent.length")) > 0, "Empty wish error missing");
await evaluate("document.querySelector('#wish-input').value='أتمنى سنة حلوة';document.querySelector('#wish-form').requestSubmit()");
await waitFor("!document.querySelector('#wish-success').hidden", 5000);
assert((await evaluate("document.querySelector('#wish-input').value")) === "", "Wish text was not cleared");
assert((await evaluate("localStorage.length")) === 0, "Wish or other content leaked to localStorage");
await evaluate("document.querySelector('#wish-success [data-next]').click()");
await waitFor("!document.querySelector('[data-scene=gift]').hidden");
await evaluate("document.querySelector('#open-gift').click()");
await waitFor("!document.querySelector('#gift-card').hidden", 5000);
await delay(750);
await assertNoOverflow("gift mobile");
assert((await evaluate("document.querySelector('#gift-card').textContent.includes('50.00')")), "Gift amount missing");
assert((await evaluate("document.querySelector('#gift-card').textContent.includes('ليست إيصالًا رسميًا')")), "Gift disclaimer missing");
await screenshot("09-gift-mobile");
await evaluate("document.querySelector('#gift-next [data-next]').click()");
await waitFor("!document.querySelector('[data-scene=ending]').hidden");
await delay(3400);
await assertNoOverflow("ending mobile");
await screenshot("10-ending-mobile");

await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await delay(400);
await screenshot("10-ending-desktop");
await assertNoOverflow("ending desktop");

await evaluate("document.querySelector('#replay').click()");
await waitFor("!document.querySelector('[data-scene=invitation]').hidden");
assert((await evaluate("document.querySelectorAll('.candle.is-out').length")) === 0, "Replay did not reset candles");
assert((await evaluate("document.querySelector('#gift-card').hidden")), "Replay did not reset gift state");
assert((await evaluate("document.querySelector('#wish-input').value")) === "", "Replay did not reset wish state");

await evaluate("Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{const e=new Error('denied');e.name='NotAllowedError';throw e;}});document.querySelectorAll('[data-scene]').forEach(s=>{s.hidden=s.dataset.scene!=='cake';s.inert=s.hidden;s.classList.toggle('scene--active',!s.hidden)});document.querySelector('#mic-button').click()");
await waitFor("document.querySelector('#mic-status').textContent.includes('لم يتم السماح')");

const widths = [320, 360, 375, 390, 414, 430, 768, 1024, 1440, 1920];
const scenes = ["invitation","envelope","countdown","reveal","prescription","cake","letter","wishes","gift","ending"];
for (const width of widths) {
  const height = width < 600 ? 844 : width < 1100 ? 900 : 1000;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
  for (const scene of scenes) {
    await evaluate(`document.querySelectorAll('[data-scene]').forEach(s=>{s.hidden=s.dataset.scene!=='${scene}';s.inert=s.hidden;s.classList.toggle('scene--active',!s.hidden)});scrollTo(0,0)`);
    await delay(20);
    await assertNoOverflow(`${scene} at ${width}px`);
  }
}

await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const reducedState = await evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,duration:parseFloat(getComputedStyle(document.querySelector('.credit-line')).animationDuration)})");
assert(reducedState.matches && reducedState.duration <= .001, `Reduced-motion rules are not active: ${JSON.stringify(reducedState)}`);

assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join('; ')}`);
assert(networkErrors.length === 0, `Network errors: ${networkErrors.join('; ')}`);
console.log(JSON.stringify({ status: "passed", consoleErrors, networkErrors, screenshots: 7 }, null, 2));
socket.close();
