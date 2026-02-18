import { useState, useCallback } from 'react'
import { TabData } from '../types'

let tabCounter = 0

function createTab(url: string = ''): TabData {
  tabCounter++
  return {
    id: `tab-${tabCounter}-${Date.now()}`,
    url,
    title: 'New Tab',
    favicon: '',
    isLoading: false,
  }
}

export function useTabs() {
  const [tabs, setTabs] = useState<TabData[]>([createTab()])
  const [activeTabId, setActiveTabId] = useState(tabs[0].id)

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0]

  const addTab = useCallback((url: string = '') => {
    const tab = createTab(url)
    setTabs((prev) => [...prev, tab])
    setActiveTabId(tab.id)
    return tab.id
  }, [])

  const closeTab = useCallback(
    (tabId: string) => {
      setTabs((prev) => {
        if (prev.length === 1) {
          const fresh = createTab()
          setActiveTabId(fresh.id)
          return [fresh]
        }
        const idx = prev.findIndex((t) => t.id === tabId)
        const next = prev.filter((t) => t.id !== tabId)
        if (tabId === activeTabId) {
          const newIdx = Math.min(idx, next.length - 1)
          setActiveTabId(next[newIdx].id)
        }
        return next
      })
    },
    [activeTabId]
  )

  const updateTab = useCallback((tabId: string, updates: Partial<TabData>) => {
    setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, ...updates } : t)))
  }, [])

  const switchTab = useCallback((tabId: string) => {
    setActiveTabId(tabId)
  }, [])

  return { tabs, activeTab, activeTabId, addTab, closeTab, updateTab, switchTab }
}
