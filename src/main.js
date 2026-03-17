const { app, BrowserWindow, ipcMain, globalShortcut, screen } = require('electron')
const path = require('path')

let win

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  win = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  win.loadFile(path.join(__dirname, 'index.html'))

  // Start in pass-through mode (clicks go through)
  win.setIgnoreMouseEvents(true, { forward: true })

  // On macOS — show on all Spaces
  if (process.platform === 'darwin') {
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  }
}

app.whenReady().then(() => {
  createWindow()

  // F9 — toggle annotation mode
  globalShortcut.register('F9', () => {
    win.webContents.send('toggle-mode')
  })

  // F10 — clear canvas
  globalShortcut.register('F10', () => {
    win.webContents.send('clear-canvas')
  })

  // F11 — quit
  globalShortcut.register('F11', () => {
    app.quit()
  })
})

// Dynamic click-through: renderer reports whether cursor is over interactive UI
ipcMain.on('set-click-through', (_, through) => {
  if (through) {
    win.setIgnoreMouseEvents(true, { forward: true })
  } else {
    win.setIgnoreMouseEvents(false)
  }
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  app.quit()
})
