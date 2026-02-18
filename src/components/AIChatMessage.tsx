import React from 'react'
import { ChatMessage } from '../types'

interface AIChatMessageProps {
  message: ChatMessage
}

export function AIChatMessage({ message }: AIChatMessageProps) {
  return (
    <div className={`chat-message ${message.role}`}>
      <span className="chat-message-role">{message.role === 'user' ? 'You' : 'AI'}</span>
      <div className="chat-message-content">{message.content || '...'}</div>
    </div>
  )
}
