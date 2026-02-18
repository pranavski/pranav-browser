import React, { useState, useRef, useEffect } from 'react'

interface AddressBarProps {
  url: string
  canGoBack: boolean
  canGoForward: boolean
  onNavigate: (url: string) => void
  onGoBack: () => void
  onGoForward: () => void
  onReload: () => void
}

function normalizeInput(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''

  if (/^https?:\/\//i.test(trimmed)) return trimmed

  if (/^[\w-]+(\.[\w-]+)+/.test(trimmed)) return `https://${trimmed}`

  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`
}

export function AddressBar({ url, canGoBack, canGoForward, onNavigate, onGoBack, onGoForward, onReload }: AddressBarProps) {
  const [inputValue, setInputValue] = useState(url)
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isFocused) {
      setInputValue(url)
    }
  }, [url, isFocused])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalized = normalizeInput(inputValue)
    if (normalized) {
      onNavigate(normalized)
      inputRef.current?.blur()
    }
  }

  const handleFocus = () => {
    setIsFocused(true)
    setTimeout(() => inputRef.current?.select(), 0)
  }

  const handleBlur = () => {
    setIsFocused(false)
    setInputValue(url)
  }

  return (
    <div className="addressbar">
      <button className="nav-btn" onClick={onGoBack} disabled={!canGoBack} title="Back (Alt+Left)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button className="nav-btn" onClick={onGoForward} disabled={!canGoForward} title="Forward (Alt+Right)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
      <button className="nav-btn" onClick={onReload} title="Reload (Ctrl+R)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 4v6h-6" />
          <path d="M1 20v-6h6" />
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
        </svg>
      </button>

      <form className="url-input-wrapper" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          className="url-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Search or enter URL..."
          spellCheck={false}
        />
      </form>
    </div>
  )
}
