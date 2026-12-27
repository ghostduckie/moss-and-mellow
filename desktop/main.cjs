'use strict';

// Electron entry point for the Moss & Mellow desktop app.
// It opens one window that shows the built game from a private app address.

const path = require('node:path');
const { app, BrowserWindow, Menu, protocol, screen, shell } = require('electron');
const { respond } = require('./serve.cjs');

const SCHEME = 'moss';
const HOST = 'game';
const HOME = `${SCHEME}://${HOST}/`;
const START_URL = `${HOME}index.html`;

// Packaged builds keep the game files next to the app in resources/dist.
const gameRoot = app.isPackaged ? path.join(process.resourcesPath, 'dist') : path.join(__dirname, '..', 'dist');

let mainWindow = null;

// Must run before the app is ready. The scheme is "standard" and "secure" so
// modules, localStorage, and crypto work the same as on the website.
protocol.registerSchemesAsPrivileged([
  {
    scheme: SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true },
  },
]);

function createWindow() {
  const area = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.max(880, Math.min(1280, area.width - 40));
  const height = Math.max(560, Math.min(860, area.height - 60));

  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 880,
    minHeight: 560,
    show: false,
    title: 'Moss & Mellow',
    backgroundColor: '#f3e9d6',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      // An idle game should keep running while the window is in the background.
      backgroundThrottling: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const contents = mainWindow.webContents;
  contents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (event, url) => {
    if (!url.startsWith(HOME)) event.preventDefault();
  });

  mainWindow.loadURL(START_URL);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    protocol.handle(SCHEME, async (request) => {
      const result = await respond(gameRoot, request.url, request.method);
      return new Response(result.body, { status: result.status, headers: result.headers });
    });

    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
