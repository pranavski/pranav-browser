export interface TabData {
  id: string
  url: string
  title: string
  favicon: string
  isLoading: boolean
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export interface ElectronAPI {
  minimize: () => void
  maximize: () => void
  close: () => void
  ollamaChat: (messages: { role: string; content: string }[], model: string) => Promise<string>
  ollamaChatStream: (messages: { role: string; content: string }[], model: string) => Promise<string>
  ollamaModels: () => Promise<string[]>
  onStreamChunk: (callback: (chunk: string) => void) => () => void
  onStreamEnd: (callback: () => void) => () => void
  onStreamError: (callback: (error: string) => void) => () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
