import { app, BrowserWindow, ipcMain, shell } from 'electron'
import path from 'path'
import { chatWithOllama, getModels } from './ollama'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
    icon: path.join(__dirname, '..', 'resources', 'icon.png'),
    backgroundColor: '#fafafa',
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// Window control IPC handlers
ipcMain.on('window:minimize', () => mainWindow?.minimize())
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow?.maximize()
  }
})
ipcMain.on('window:close', () => mainWindow?.close())

// Ollama IPC handlers
ipcMain.handle('ollama:chat', async (_event, messages: { role: string; content: string }[], model: string) => {
  return chatWithOllama(messages, model)
})

ipcMain.handle('ollama:chat-stream', async (event, messages: { role: string; content: string }[], model: string) => {
  const url = 'http://localhost:11434/api/chat'
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, stream: true }),
    })

    if (!response.ok) {
      throw new Error(`Ollama returned ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let fullContent = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n').filter(Boolean)

      for (const line of lines) {
        try {
          const json = JSON.parse(line)
          if (json.message?.content) {
            fullContent += json.message.content
            event.sender.send('ollama:stream-chunk', json.message.content)
          }
        } catch {
          // skip malformed JSON lines
        }
      }
    }

    event.sender.send('ollama:stream-end')
    return fullContent
  } catch (error: any) {
    event.sender.send('ollama:stream-error', error.message)
    throw error
  }
})

ipcMain.handle('ollama:models', async () => {
  return getModels()
})

ipcMain.on('open-external', (_event, url: string) => {
  shell.openExternal(url)
})
