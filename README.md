# مرجع الطرفية — macOS Terminal Commands Reference

مرجع أوامر عربي احترافي لسطر أوامر macOS، مبني كتطبيق سطح مكتب (Electron) بمراحل.
**الشرح بالعربية والأوامر بالإنجليزية** — بتصميم داكن مستوحى من توثيق [OpenCode](https://opencode.ai/docs/fr/commands/).

---

## 🗺️ خارطة المراحل

| المرحلة | الوصف | الحالة |
|---------|-------|--------|
| **1** | نموذج أولي: ملف `index.html` واحد (HTML + CSS + JS مضمّنة) للمعاينة في المتصفح | ✅ منجزة |
| **2** | **Electron**: نفس التصميم، البيانات في `commands.js` مستقل، الخطوط مضمّنة محلياً لتعمل بدون إنترنت | ✅ منجزة |
| **3** | ميزات متقدمة: فئات أكثر، مفضلة، سجل نسخ، بحث متقدم، وضع فاتح | 🔮 مستقبلية |

## 📁 بنية المشروع (المرحلة 2)

```
terminal-commands/
├─ index.html          ← البنية فقط (لا محتوى) — يستورد 3 ملفات
├─ styles.css          ← كل التنسيقات + الخطوط المحلية + قواعد Electron
├─ commands.js         ← قاعدة البيانات: مصفوفة SECTIONS (الأقسام والأوامر)
├─ app.js              ← منطق IIFE: نسخ، بحث، scroll spy، العودة للأعلى، اختصارات
├─ main.js             ← نقطة دخول Electron (نافذة آمنة 1280×840)
├─ package.json        ← أوامر start / dist + تبعيات electron / electron-packager
├─ fonts/              ← 26 ملف woff2 + fonts.css (بدون CDN)
├─ README.md           ← هذا الملف
├─ AGENTS.md           ← قواعد المشروع لأي وكيل برمجي (اقرأه قبل أي تعديل)
├─ CLAUDE.md           ← موجّه لـ Claude Code (يحيل إلى AGENTS.md)
├─ .gitignore
├─ .vscode/            ← إعدادات VSCode وتوصيات الإضافات
└─ .opencode/command/  ← أوامر جاهزة لـ OpenCode (مثل /stage2)
```

## 🚀 التشغيل والمعاينة

لا توجد خطوة بناء (no build step) — نفس التصميم يعمل في المتصفح و Electron معاً.

### في المتصفح (معاينة سريعة)
```bash
python3 -m http.server 8080
# ثم افتح http://localhost:8080
```
داخل VSCode: ثبّت إضافة **Live Server** (موصى بها في `.vscode/extensions.json`) ثم اضغط "Go Live".

### كتطبيق سطح مكتب (Electron)
```bash
npm install        # تثبيت التبعيات (مرة واحدة)
npm start          # تشغيل التطبيق في نافذة Electron
npm run dist       # بناء .app غير موقّع في release/
```

> **ملاحظة أمان**: `npm run dist` يبني تطبيقاً غير موقّع (unsigned mac .app).
> على macOS سيظهر تحذير "المطوّر غير موثوق" عند أول فتح — اتبع إرشادات
> `System Settings → Privacy & Security` للسماح بالتشغيل، أو وقّعه بشهادة Apple.

## ➕ إضافة أمر أو قسم جديد

كل المحتوى في مصفوفة **`SECTIONS`** داخل `commands.js` (وليس في HTML). الواجهة كلها
(القائمة الجانبية، الفهرس، البحث، العدّادات) تُبنى تلقائياً عبر
`buildSidebar()` و `buildToc()` و `buildSections()` في `app.js`.

لإضافة أمر جديد أضف عنصراً إلى `commands` داخل القسم المناسب:

```js
{
  id: 'unique-id',            // معرف فريد بالإنجليزية
  name: 'command-name',       // اسم الأمر (إنجليزي، يظهر بخط mono)
  desc: 'وصف عربي قصير',      // يظهر في رأس البطاقة
  note: 'شرح عربي مفصل',      // يدعم <b> للتمييز
  cmd: 'command --flag value', // الأمر الجاهز للنسخ (إنجليزي دائماً)
  warn: true,                 // اختياري: تمييز تحذيري برتقالي
  example: 'command example', // اختياري: مثال عملي
  exampleNote: 'شرح المثال',   // اختياري
}
```

## 🎨 هوية التصميم (ملخص)

- Dark mode: خلفية `#0a0a0a`، حدود `#1f1f1f`، تمييز أزرق `#7aa2f7` وبنفسجي `#bb9af7`.
- الخطوط: `IBM Plex Sans Arabic` للعربية و `JetBrains Mono` للأوامر — مضمّنة **محلياً**
  من مجلد `fonts/` (بدون CDN، تعمل دون اتصال) مع بدائل نظامية.
- التفاصيل الكاملة في `AGENTS.md`.
