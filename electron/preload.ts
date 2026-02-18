import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),

  // Ollama
  ollamaChat: (messages: { role: string; content: string }[], model: string) =>
    ipcRenderer.invoke('ollama:chat', messages, model),

  ollamaChatStream: (messages: { role: string; content: string }[], model: string) =>
    ipcRenderer.invoke('ollama:chat-stream', messages, model),

  ollamaModels: () => ipcRenderer.invoke('ollama:models'),

  onStreamChunk: (callback: (chunk: string) => void) => {
    const handler = (_event: any, chunk: string) => callback(chunk)
    ipcRenderer.on('ollama:stream-chunk', handler)
    return () => ipcRenderer.removeListener('ollama:stream-chunk', handler)
  },

  onStreamEnd: (callback: () => void) => {
    const handler = () => callback()
    ipcRenderer.on('ollama:stream-end', handler)
    return () => ipcRenderer.removeListener('ollama:stream-end', handler)
  },

  onStreamError: (callback: (error: string) => void) => {
    const handler = (_event: any, error: string) => callback(error)
    ipcRenderer.on('ollama:stream-error', handler)
    return () => ipcRenderer.removeListener('ollama:stream-error', handler)
  },
})
