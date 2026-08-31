# CLAUDE.md — مرجع الطرفية (macOS Terminal Commands)

@AGENTS.md

## موجز سريع

- تطبيق مرجع أوامر macOS Terminal — **واجهة عربية RTL، والأوامر بالإنجليزية**.
- المرحلة الحالية (2): **Electron** — ملفات منفصلة (`index.html` + `styles.css` +
  `commands.js` + `app.js` + `main.js`)، نفس التصميم يعمل في المتصفح و Electron.
- كل الأوامر والأقسام في مصفوفة `SECTIONS` داخل `commands.js` — لا محتوى مكتوباً في HTML.
- التصميم: داكن بأسلوب توثيق OpenCode — التفاصيل والقواعد الكاملة في `AGENTS.md`.

## التشغيل

```bash
# في المتصفح (معاينة سريعة)
python3 -m http.server 8080   # ثم http://localhost:8080

# كتطبيق سطح مكتب
npm install   # مرة واحدة
npm start     # تشغيل Electron

# بناء .app غير موقّع
npm run dist  # الناتج في release/
```
