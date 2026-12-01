# Chapter 25 — The Story of Manar

هدية عيد ميلاد رقمية سينمائية، مبنية بالكامل باستخدام HTML وCSS وVanilla JavaScript، وتعمل مباشرة دون build step أو dependencies.

## التشغيل المحلي

يفضل تشغيل خادم محلي حتى تعمل ES Modules والميكروفون كما ينبغي:

```powershell
python -m http.server 8000
```

ثم افتح `http://localhost:8000`. الرمز التجريبي هو `3011`.

> الميكروفون يحتاج HTTPS عند النشر، أو `localhost` أثناء التطوير. لا يتم تسجيل الصوت أو حفظه أو إرساله.

## البنية

- `index.html`: البنية الدلالية للمشاهد العشرة.
- `css/`: design tokens، typography، المشاهد، الحركة، وresponsive rules.
- `js/config.js`: القيم القابلة للتعديل مثل التاريخ والرمز والهدية.
- `js/journey.js`: state machine وانتقالات القصة.
- `js/audio.js`: مقطوعة ambient piano أصلية مولدة لحظيًا عبر Web Audio API.
- `js/cake.js`: الشموع، اللمس، وتحليل النفخ المحلي best-effort.
- `docs/`: نظام التصميم، النشر، وتقرير الاختبارات الفعلي.

## الخصوصية والحدود التقنية

- الرمز بوابة تجريبية فقط؛ GitHub Pages لا يوفر authentication حقيقيًا.
- العد يعتمد على ساعة جهاز الزائرة، والهدف ثابت عند `2026-11-29T22:00:00Z`.
- الأمنيات لا تُخزّن في `localStorage` أو `sessionStorage` ولا تُرسل لأي خدمة.
- بطاقة 50 ILS هدية شخصية وليست إيصالًا بنكيًا ولا إثبات تحويل.
- لا توجد analytics أو cookies أو tracking scripts أو API calls.

## الخطوط

تُضمّن Great Vibes وLora وNoto Naskh Arabic محليًا من مشروع Google Fonts، بترخيص SIL Open Font License. راجع `assets/fonts/OFL.txt`.

## النشر

راجع [تعليمات النشر](./docs/deployment.md). لا يقوم المشروع بأي نشر أو push تلقائي.
