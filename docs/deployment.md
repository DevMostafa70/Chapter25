# GitHub Pages Deployment

1. أنشئ repository جديدًا، والاسم المقترح `chapter-25`.
2. ارفع محتويات هذا المجلد إلى جذر الـrepository، بحيث يبقى `index.html` في الجذر.
3. من GitHub افتح **Settings → Pages**.
4. اختر **Deploy from a branch**، ثم الفرع المطلوب والمجلد `/ (root)`.
5. انتظر اكتمال Pages deployment، ثم افتح الرابط الذي يعرضه GitHub.

الشكل المتوقع للرابط:

```text
https://USERNAME.github.io/chapter-25/
```

كل المسارات نسبية ومتوافقة مع repository-based deployment. ملف `.nojekyll` يمنع معالجة Jekyll غير المطلوبة.

## قبل المشاركة

- افتح الرابط من الهاتف وتأكد من الصوت والشموع.
- الميكروفون يعمل فقط عبر HTTPS (يوفره GitHub Pages).
- راجع التاريخ والرمز والهدية في `js/config.js`.
- تذكّر أن `noindex` و`robots.txt` لا يمثلان حماية أو خصوصية فعلية، وأن ملفات GitHub Pages قد تكون عامة.
