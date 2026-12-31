# لورد درنك | Lord Drink

موقع تفاعلي لعلامة مشروبات عراقية تجريبية: زجاجة ثلاثية الأبعاد تطفو في سائل متحرك، وعصير ينسكب من الأعلى مع كل نكهة. بالعربية والإنجليزية.

An interactive landing page for a fictional Iraqi drinks brand: a 3D glass bottle floating in simulated liquid, with juice pouring in from above on every flavour change. Arabic and English.

## التقنيات

HTML وCSS وJavaScript من دون build، ومكتبة [three.js](https://threejs.org) 0.169. كل الأشكال والملصقات مرسومة بالكود، من دون صور أو نماذج جاهزة.

## التشغيل

يحتاج الموقع إلى خادم محلي، لأن المتصفح يمنع ملفات module من `file://`:

```bash
npx serve .
```

أو استخدم Live Server في VS Code.

## الملفات

| الملف | المحتوى |
| --- | --- |
| `js/content.js` | النكهات والأسعار وكل النصوص باللغتين |
| `js/shop.js` | تبديل اللغة والصندوق والأقسام |
| `js/stage.js` | السائل والزجاجة والفواكه |
| `css/style.css` | التصميم |

## ملاحظة

العلامة والأسعار والمعلومات تجريبية، وزر الطلب لا يرسل طلبًا حقيقيًا.
