import React, { useState, useEffect, useCallback, useRef, createRef } from 'react'
import { TitleBar } from './components/TitleBar'
import { TabBar } from './components/TabBar'
import { AddressBar } from './components/AddressBar'
import { WebView, WebViewHandle } from './components/WebView'
import { AISidebar } from './components/AISidebar'
import { useTabs } from './hooks/useTabs'

export default function App() {
  const { tabs, activeTab, activeTabId, addTab, closeTab, updateTab, switchTab } = useTabs()
  const [aiSidebarOpen, setAiSidebarOpen] = useState(false)
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(false)

  // Keep a ref for each tab's webview
  const webviewRefs = useRef<Map<string, React.RefObject<WebViewHandle | null>>>(new Map())

  for (const tab of tabs) {
    if (!webviewRefs.current.has(tab.id)) {
      webviewRefs.current.set(tab.id, createRef<WebViewHandle>())
    }
  }
  for (const id of webviewRefs.current.keys()) {
    if (!tabs.find((t) => t.id === id)) {
      webviewRefs.current.delete(id)
    }
  }

  const getActiveWebview = useCallback(() => {
    return webviewRefs.current.get(activeTabId)?.current ?? null
  }, [activeTabId])

  const handleNavigate = useCallback(
    (url: string) => {
      updateTab(activeTabId, { url })
      getActiveWebview()?.loadURL(url)
    },
    [activeTabId, updateTab, getActiveWebview]
  )

  const handleGoBack = useCallback(() => {
    getActiveWebview()?.goBack()
  }, [getActiveWebview])

  const handleGoForward = useCallback(() => {
    getActiveWebview()?.goForward()
  }, [getActiveWebview])

  const handleReload = useCallback(() => {
    getActiveWebview()?.reload()
  }, [getActiveWebview])

  const updateNavState = useCallback(() => {
    const wv = getActiveWebview()
    setCanGoBack(wv?.canGoBack() ?? false)
    setCanGoForward(wv?.canGoForward() ?? false)
  }, [getActiveWebview])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 't') {
        e.preventDefault()
        addTab()
      }
      if (e.ctrlKey && e.key === 'w') {
        e.preventDefault()
        closeTab(activeTabId)
      }
      if (e.ctrlKey && e.key === 'l') {
        e.preventDefault()
        const input = document.querySelector('.url-input') as HTMLInputElement
        input?.focus()
        input?.select()
      }
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault()
        setAiSidebarOpen((prev) => !prev)
      }
      if (e.ctrlKey && e.key === 'r') {
        e.preventDefault()
        handleReload()
      }
      if (e.ctrlKey && e.key === 'Tab') {
        e.preventDefault()
        const idx = tabs.findIndex((t) => t.id === activeTabId)
        const nextIdx = (idx + 1) % tabs.length
        switchTab(tabs[nextIdx].id)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeTabId, tabs, addTab, closeTab, switchTab, handleReload])

  return (
    <div className="app">
      <TitleBar aiSidebarOpen={aiSidebarOpen} onToggleAI={() => setAiSidebarOpen((p) => !p)} />
      <TabBar
        tabs={tabs}
        activeTabId={activeTabId}
        onSwitchTab={switchTab}
        onCloseTab={closeTab}
        onAddTab={() => addTab()}
      />
      <AddressBar
        url={activeTab.url}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onNavigate={handleNavigate}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        onReload={handleReload}
      />
      <div className="content-area">
        {tabs.map((tab) => (
          <WebView
            key={tab.id}
            ref={webviewRefs.current.get(tab.id)!}
            isActive={tab.id === activeTabId}
            onTitleChange={(title) => updateTab(tab.id, { title })}
            onUrlChange={(url) => {
              updateTab(tab.id, { url })
              if (tab.id === activeTabId) updateNavState()
            }}
            onFaviconChange={(favicon) => updateTab(tab.id, { favicon })}
            onLoadingChange={(isLoading) => {
              updateTab(tab.id, { isLoading })
              if (tab.id === activeTabId) updateNavState()
            }}
          />
        ))}
        {aiSidebarOpen && <AISidebar pageTitle={activeTab.title} pageUrl={activeTab.url} />}
      </div>
    </div>
  )
}
