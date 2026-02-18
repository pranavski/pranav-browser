import React from 'react'
import { TabData } from '../types'

interface TabProps {
  tab: TabData
  isActive: boolean
  onClick: () => void
  onClose: (e: React.MouseEvent) => void
}

export function Tab({ tab, isActive, onClick, onClose }: TabProps) {
  return (
    <div className={`tab ${isActive ? 'active' : ''}`} onClick={onClick} title={tab.title}>
      {tab.isLoading ? (
        <div className="tab-loading" />
      ) : tab.favicon ? (
        <img className="tab-favicon" src={tab.favicon} alt="" />
      ) : (
        <svg className="tab-favicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
        </svg>
      )}
      <span className="tab-title">{tab.title}</span>
      <button
        className="tab-close"
        onClick={(e) => {
          e.stopPropagation()
          onClose(e)
        }}
        title="Close tab"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
