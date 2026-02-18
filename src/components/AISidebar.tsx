import React, { useState, useRef, useEffect } from 'react'
import { useAI } from '../hooks/useAI'
import { AIChatMessage } from './AIChatMessage'

interface AISidebarProps {
  pageTitle: string
  pageUrl: string
}

export function AISidebar({ pageTitle, pageUrl }: AISidebarProps) {
  const { messages, isStreaming, model, models, error, setModel, sendMessage, clearChat } = useAI()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isStreaming) {
      sendMessage(input)
      setInput('')
    }
  }

  const handleSummarize = () => {
    if (isStreaming) return
    const context = pageUrl ? `Page: "${pageTitle}" (${pageUrl})` : 'the current page'
    sendMessage(`Summarize ${context}. Give a concise summary of what this page is about.`)
  }

  const handleExplain = () => {
    if (isStreaming) return
    const context = pageUrl ? `Page: "${pageTitle}" (${pageUrl})` : 'the current page'
    sendMessage(`Explain ${context} in simple terms. What is it and why might someone visit this page?`)
  }

  return (
    <div className="ai-sidebar">
      <div className="ai-sidebar-header">
        <span className="ai-sidebar-title">AI Assistant</span>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {models.length > 0 && (
            <select className="ai-model-select" value={model} onChange={(e) => setModel(e.target.value)}>
              {models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}
          {messages.length > 0 && (
            <button
              className="nav-btn"
              onClick={clearChat}
              title="Clear chat"
              style={{ width: 24, height: 24 }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="ai-messages">
        {messages.length === 0 ? (
          <div className="ai-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2a4 4 0 014 4v1a4 4 0 01-8 0V6a4 4 0 014-4z" />
              <path d="M6 10v2a6 6 0 0012 0v-2" />
              <path d="M12 18v4M8 22h8" />
            </svg>
            <p>Ask anything or use quick actions below.</p>
            {models.length === 0 && (
              <p style={{ color: '#cc6600', fontSize: 11 }}>
                Ollama not detected. Make sure Ollama is running on localhost:11434.
              </p>
            )}
            <div className="ai-quick-actions">
              <button className="ai-quick-btn" onClick={handleSummarize}>
                Summarize page
              </button>
              <button className="ai-quick-btn" onClick={handleExplain}>
                Explain page
              </button>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <AIChatMessage key={msg.id} message={msg} />
            ))}
            {error && <div className="chat-message-error">{error}</div>}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <form className="ai-input-area" onSubmit={handleSubmit}>
        <input
          className="ai-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isStreaming ? 'AI is thinking...' : 'Ask AI anything...'}
          disabled={isStreaming}
        />
        <button className="ai-send-btn" type="submit" disabled={isStreaming || !input.trim()} title="Send">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  )
}
