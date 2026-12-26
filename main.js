'use strict';

const { app, BrowserWindow, session, shell } = require('electron');
const path = require('path');

const PRIVACY_URL = 'https://nexplay-tool-apps-privacy.saddambeg4517.workers.dev/privacy';

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 420,
    minHeight: 560,
    show: false,
    backgroundColor: '#f4f6fb',
    title: 'Image Compressor by Nex Play',
    icon: path.join(__dirname, 'app', 'icons', 'icon-512.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.removeMenu();

  // The tool itself is fully local: it loads the bundled copy of the PWA
  // files from disk and never needs the internet to compress a photo.
  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Keep the app window on the local tool. The only external link in the UI
  // is the privacy policy, which opens in the user's default browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url === PRIVACY_URL) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
      if (url === PRIVACY_URL) {
        shell.openExternal(url);
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function setupDownloads() {
  // The page saves the compressed photo through a blob download link.
  // Show a normal Windows save dialog with the file name the page chose.
  session.defaultSession.on('will-download', (event, item) => {
    item.setSaveDialogOptions({
      title: 'Save compressed photo',
      defaultPath: path.join(app.getPath('downloads'), item.getFilename())
    });
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    setupDownloads();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
