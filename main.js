'use strict';

/* ============================================================
   مرجع الطرفية — العملية الرئيسية لـ Electron (المرحلة 2)
   الواجهة عرض فقط ولا تحتاج أي Node APIs، لذلك نُغلقات جميع
   الحمايات الافتراضية: contextIsolation مفعّل و nodeIntegration معطّل.
   ============================================================ */

const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 1180,
    minHeight: 760,
    backgroundColor: '#0a0a0a',
    titleBarStyle: 'hiddenInset',
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once('ready-to-show', () => win.show());

  win.loadFile(path.join(__dirname, 'index.html'));

  /* فتح أي رابط خارجي في متصفح النظام بدل نافذة التطبيق */
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
