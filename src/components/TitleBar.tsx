import React from 'react'

interface TitleBarProps {
  aiSidebarOpen: boolean
  onToggleAI: () => void
}

export function TitleBar({ aiSidebarOpen, onToggleAI }: TitleBarProps) {
  return (
    <div className="titlebar">
      <span className="titlebar-title">Pranav</span>
      <div className="titlebar-spacer" />

      <button
        className={`ai-toggle-btn ${aiSidebarOpen ? 'active' : ''}`}
        onClick={onToggleAI}
        title="Toggle AI Sidebar (Ctrl+Shift+A)"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a4 4 0 0 1 4 4v1a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z" />
          <path d="M6 10v2a6 6 0 0 0 12 0v-2" />
          <path d="M12 18v4" />
          <path d="M8 22h8" />
        </svg>
        AI
      </button>

      <div className="titlebar-controls">
        <button className="titlebar-btn" onClick={() => window.electronAPI.minimize()} title="Minimize">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14" />
          </svg>
        </button>
        <button className="titlebar-btn" onClick={() => window.electronAPI.maximize()} title="Maximize">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="5" y="5" width="14" height="14" rx="1" />
          </svg>
        </button>
        <button className="titlebar-btn close" onClick={() => window.electronAPI.close()} title="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
