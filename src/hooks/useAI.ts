import { useState, useEffect, useCallback, useRef } from 'react'
import { ChatMessage } from '../types'

let msgCounter = 0

export function useAI() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [model, setModel] = useState('llama3.2')
  const [models, setModels] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const streamContentRef = useRef('')

  useEffect(() => {
    window.electronAPI?.ollamaModels().then((m) => {
      if (m.length > 0) {
        setModels(m)
        setModel(m[0])
      }
    }).catch(() => {})
  }, [])

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return

      setError(null)
      const userMsg: ChatMessage = {
        id: `msg-${++msgCounter}`,
        role: 'user',
        content: content.trim(),
      }
      setMessages((prev) => [...prev, userMsg])

      const assistantMsgId = `msg-${++msgCounter}`
      setMessages((prev) => [...prev, { id: assistantMsgId, role: 'assistant', content: '' }])
      setIsStreaming(true)
      streamContentRef.current = ''

      const removeChunk = window.electronAPI.onStreamChunk((chunk) => {
        streamContentRef.current += chunk
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, content: streamContentRef.current } : m))
        )
      })

      const removeEnd = window.electronAPI.onStreamEnd(() => {
        setIsStreaming(false)
        cleanup()
      })

      const removeError = window.electronAPI.onStreamError((err) => {
        setIsStreaming(false)
        setError(err)
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId || m.content))
        cleanup()
      })

      function cleanup() {
        removeChunk()
        removeEnd()
        removeError()
      }

      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }))

      try {
        await window.electronAPI.ollamaChatStream(history, model)
      } catch {
        // Error handled by stream error listener
      }
    },
    [messages, model, isStreaming]
  )

  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  return { messages, isStreaming, model, models, error, setModel, sendMessage, clearChat }
}
