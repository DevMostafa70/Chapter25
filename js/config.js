export const CONFIG = Object.freeze({
  recipient: Object.freeze({ nameEn: "Manar", nameAr: "منار", nicknameEn: "Manoor", nicknameAr: "منور", profession: "Pharmacist", title: "Dr.", age: 25 }),
  birthday: Object.freeze({ display: "30/11/2026", utc: "2026-11-29T22:00:00Z", timezone: "Asia/Hebron" }),
  pin: "3011",
  gift: Object.freeze({ amount: 50, currency: "ILS", bankEn: "Bank of Palestine", bankAr: "بنك فلسطين" }),
  motion: Object.freeze({ sceneTransitionMs: 520, envelopeOpenMs: 1900, giftOpenMs: 1050 }),
  audio: Object.freeze({ masterVolume: 0.12, duckVolume: 0.015, tempoMs: 1700 }),
  storageKey: "chapter25.journey.v1",
  sceneOrder: Object.freeze(["invitation", "envelope", "countdown", "reveal", "prescription", "cake", "letter", "wishes", "gift", "ending"]),
  pinErrors: Object.freeze([
    "دكتورة، شكلك أخذتي جرعة نسيان اليوم!",
    "ركزي يا منور، الموضوع أسهل من امتحان الفارما.",
    "ممنوع العصبية، جربي مرة ثانية.",
    "لسه المفاجأة مستنياكي، حاولي كمان مرة."
  ])
});
