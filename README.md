# رُواء — لاندنج بيج الخرائط الذهنية

صفحة واحدة (One Page) لترويج إصدارات رُواء الأربعة:
**الأربعون النووية** (4 د) · **سلسلة سورة البقرة — 3 أجزاء** (12 د) · **سورة آل عمران** (12 د) · **مفكرة رُواء** (10 د).
موقع ستاتيك بالكامل: HTML + CSS + Vanilla JS، بدون أي خطوة build.

## التشغيل محلياً

```bash
py -m http.server 5187
```

ثم افتح `http://localhost:5187`.

## النشر

ارفع محتويات المجلد كما هو على أي استضافة ستاتيك (Netlify / Vercel / GitHub Pages / Cloudflare Pages / استضافة عادية).
لا يوجد باكند ولا متغيرات بيئة — الطلبات كلها تروح على واتساب.

## بنية الملفات

```
index.html                  الصفحة كاملة (كل الأقسام)
assets/css/styles.css       التصميم (متغيّرات الألوان بأول الملف)
assets/js/main.js           محرّك الخرائط الذهنية + أنيميشن السكرول
assets/images/
  Artboard_4.png            اللوجو الأصلي (مرجع)
  rowaa-logo.png            اللوجو الكامل (يُستخدم بالهيرو)
  rowaa-mark.png            الشعار المجرّد (النافبار + الفوتر)
  favicon-64.png            أيقونة التبويب
  apple-touch-icon.png      أيقونة iOS
  og-image.jpg              صورة المشاركة على السوشال
```

## التعديلات الشائعة

| بدك تعدّل | وين |
|---|---|
| الأسعار (4 / 12 / 12 / 10) | `index.html` — ابحث عن `price__num` (وكذلك قائمة `cta__prices`) |
| رقم الواتساب | `index.html` — ابحث عن `962782341602` (بكل الأزرار + الفوتر) |
| نص الرسالة الجاهزة بالواتساب | البارامتر `?text=` بالرابط (لازم يكون URL-encoded) |
| روابط فيسبوك / انستغرام | `index.html` — ابحث عن `facebook.com` و `instagram.com` |
| ألوان البراند | `assets/css/styles.css` — قسم `:root` بأول الملف |
| ألوان الخرائط الذهنية | نفس الملف — متغيّرات `--p-*` (باستيل) و `--q-*` (أخضر/أزرق) |
| سنة الحقوق | `index.html` — ابحث عن `2026` |
| نصوص الصفحة | `index.html` مباشرة — كل النصوص مكتوبة داخله، ما في ملف محتوى منفصل |

## إضافة خريطة ذهنية جديدة

انسخ أي `<article class="sample" data-mm>` من قسم العيّنات وعدّل النصوص. المطلوب بس:

- عقدة مركزية واحدة: `<div class="node node--root node--<لون>" data-mm-root>`
- عقد فرعية داخل `.mm__branches`: `<div class="node node--<لون>" data-mm-branch>`
- عنصر `<svg class="mm__links">` فاضي — الجافاسكربت بيرسم خطوط الربط لحاله ويعيد رسمها مع كل تغيير حجم

الألوان الجاهزة: `node--sand` `node--green` `node--pink` `node--mustard` `node--violet`
(باستيل — الأربعين النووية) و `node--emerald` `node--sky` `node--aqua` `node--teal` (أخضر/أزرق — البقرة).

## صور المنتجات الحقيقية (لم تُرفق بعد)

معاينتا **سورة آل عمران** و**مفكرة رُواء** مرسومتان حاليًا بـ SVG داخل `index.html` (وليستا صورًا).
لاستبدالهما بالتصاميم الأصلية:

1. ضع الصور في `assets/images/` (مثلًا `imran-cover.jpg` و `planner-page.jpg`).
2. في `index.html` ابحث عن `card__preview--imran` و `card__preview--planner`.
3. استبدل عنصر `<svg>…</svg>` داخل كل منهما بـ:
   `<img src="assets/images/imran-cover.jpg" alt="غلاف سورة آل عمران" width="1200" height="740" loading="lazy">`
4. اضغط الصور قبل الرفع (‏WebP أو JPEG بجودة ~80، وعرض 1200px يكفي) — أولوية سرعة الموبايل.

## ملاحظات تقنية

- **بدون Tailwind:** استُخدم CSS مكتوب بإيد مع CSS Variables بدل Tailwind CDN — أخف بكثير على الموبايل (الـ Play CDN بيجيب ~100KB JS وبيعمل compile وقت التشغيل)، وبدون خطوة build.
- **الخطوط:** Cairo (النصوص) + Reem Kufi (العناوين الكبيرة) + Amiri (الآيات والأحاديث) من Google Fonts مع `display=swap`.
- **الأنيميشن:** Intersection Observer + `stroke-dasharray/dashoffset` على مسارات SVG. الخطوط تُحسب من مواقع العقد الفعلية عبر `ResizeObserver`، فتضبط نفسها على أي مقاس شاشة.
- **RTL:** الصفحة كلها `dir="rtl"` وتستخدم خصائص منطقية (`inset-inline`, `padding-inline`) بدل اليمين/الشمال.
- **تقليل الحركة:** يُحترم `prefers-reduced-motion` — كل شي بيظهر فوراً بدون أنيميشن.
- **اختُبرت على:** 320px (أصغر موبايل شائع)، 375px (iPhone SE)، و1280px (ديسكتوب).
- **لغة الموقع:** فصحى معاصرة.
