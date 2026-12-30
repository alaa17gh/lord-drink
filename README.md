# لورد درنك | Lord Drink

موقع تفاعلي لماركة مشروبات عراقية تجريبية: قنينة زجاج 3D تطفو بسائل متحرك، وموجة تغطي الشاشة ويا كل نكهة. عربي وإنجليزي.

An interactive landing page for a fictional Iraqi drinks brand: a 3D glass bottle floating in simulated liquid, with a wave that sweeps the screen on every flavour change. Arabic and English.

## التقنيات

HTML وCSS وJavaScript بدون build، ومكتبة [three.js](https://threejs.org) 0.169. كل الأشكال والملصقات مرسومة بالكود، بدون صور أو موديلات.

## التشغيل

الموقع يحتاج سيرفر محلي، لأن المتصفح يمنع ملفات الـ module من `file://`:

```bash
npx serve .
```

أو استخدم Live Server بـ VS Code.

## الملفات

| الملف | شنو بيه |
| --- | --- |
| `js/content.js` | النكهات والأسعار وكل النصوص باللغتين |
| `js/shop.js` | تبديل اللغة والصندوق والأقسام |
| `js/stage.js` | السائل والقنينة والفواكه |
| `css/style.css` | التصميم |

## ملاحظة

الماركة والأسعار والمعلومات تجريبية، وزر الطلب ما يرسل طلب حقيقي.
