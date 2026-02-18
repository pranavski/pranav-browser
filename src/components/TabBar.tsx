import React from 'react'
import { TabData } from '../types'
import { Tab } from './Tab'

interface TabBarProps {
  tabs: TabData[]
  activeTabId: string
  onSwitchTab: (id: string) => void
  onCloseTab: (id: string) => void
  onAddTab: () => void
}

export function TabBar({ tabs, activeTabId, onSwitchTab, onCloseTab, onAddTab }: TabBarProps) {
  return (
    <div className="tabbar">
      {tabs.map((tab) => (
        <Tab
          key={tab.id}
          tab={tab}
          isActive={tab.id === activeTabId}
          onClick={() => onSwitchTab(tab.id)}
          onClose={() => onCloseTab(tab.id)}
        />
      ))}
      <button className="tab-add" onClick={onAddTab} title="New Tab (Ctrl+T)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  )
}
