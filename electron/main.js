/* ============================================================================
 *  MANSHOOR — Electron shell (win / mac / linux)
 *  Loads the bundled single-file app over file:// — 100% offline by design.
 *  Deliberately minimal: no auto-update, no remote content, no node in the
 *  renderer, external links go to the system browser.
 * ========================================================================== */
"use strict";

const { app, BrowserWindow, shell, Menu, session } = require("electron");
const path = require("node:path");

const APP_FILE = path.join(__dirname, "app", "Manshoor.html");

/* single instance — a second launch just focuses the window */
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  let win = null;

  function createWindow() {
    win = new BrowserWindow({
      width: 1280,
      height: 860,
      minWidth: 420,
      minHeight: 560,
      backgroundColor: "#070a14",
      title: "منشور — Manshoor",
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        spellcheck: false,
      },
    });

    win.once("ready-to-show", () => win.show());
    win.loadFile(APP_FILE).catch((err) => {
      // the app file is bundled — this can only mean a broken package
      console.error("Failed to load Manshoor.html:", err);
    });

    /* external links (docs, GitHub) open in the system browser */
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
      return { action: "deny" };
    });

    win.on("closed", () => { win = null; });
  }

  /* hardening: no extra permissions for the file:// origin */
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, callback) => {
    callback(false);
  });

  app.on("second-instance", () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.on("ready", () => {
    /* keep a tiny, clean menu on desktop */
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: "Manshoor", submenu: [
        { role: "about" },
        { type: "separator" },
        { role: "reload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "quit" },
      ] },
      { role: "editMenu" },
      { role: "viewMenu" },
    ]));
    createWindow();
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });

  app.on("activate", () => {
    if (win === null) createWindow();
  });

  app.on("web-contents-created", (_e, contents) => {
    /* belt & braces: block navigation away from the bundled app */
    contents.on("will-navigate", (event, url) => {
      const fileUrl = require("node:url").pathToFileURL(APP_FILE).toString();
      if (!url.startsWith(fileUrl)) event.preventDefault();
    });
  });
}
