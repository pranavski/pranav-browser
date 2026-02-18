import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react'

export interface WebViewHandle {
  loadURL: (url: string) => void
  goBack: () => void
  goForward: () => void
  reload: () => void
  canGoBack: () => boolean
  canGoForward: () => boolean
}

interface WebViewProps {
  isActive: boolean
  onTitleChange: (title: string) => void
  onUrlChange: (url: string) => void
  onFaviconChange: (favicon: string) => void
  onLoadingChange: (loading: boolean) => void
}

export const WebView = forwardRef<WebViewHandle, WebViewProps>(function WebView(
  { isActive, onTitleChange, onUrlChange, onFaviconChange, onLoadingChange },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const webviewRef = useRef<Electron.WebviewTag | null>(null)
  const [hasLoaded, setHasLoaded] = useState(false)
  const callbacksRef = useRef({ onTitleChange, onUrlChange, onFaviconChange, onLoadingChange })
  callbacksRef.current = { onTitleChange, onUrlChange, onFaviconChange, onLoadingChange }

  // Create webview element once and attach event listeners
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const webview = document.createElement('webview') as Electron.WebviewTag
    webview.setAttribute('allowpopups', 'true')
    webview.style.width = '100%'
    webview.style.height = '100%'
    webview.style.border = 'none'
    webview.style.display = 'none'

    container.appendChild(webview)
    webviewRef.current = webview

    const onDomReady = () => {
      webview.style.display = ''
    }

    const onTitleUpdate = (e: any) => {
      callbacksRef.current.onTitleChange(e.title)
    }

    const onDidNavigate = (e: any) => {
      callbacksRef.current.onUrlChange(e.url)
    }

    const onFavicon = (e: any) => {
      if (e.favicons && e.favicons.length > 0) {
        callbacksRef.current.onFaviconChange(e.favicons[0])
      }
    }

    const onLoadStart = () => {
      callbacksRef.current.onLoadingChange(true)
    }

    const onLoadStop = () => {
      callbacksRef.current.onLoadingChange(false)
      setHasLoaded(true)
    }

    const onNewWindow = (e: any) => {
      webview.loadURL(e.url)
    }

    webview.addEventListener('dom-ready', onDomReady)
    webview.addEventListener('page-title-updated', onTitleUpdate)
    webview.addEventListener('did-navigate', onDidNavigate)
    webview.addEventListener('did-navigate-in-page', onDidNavigate)
    webview.addEventListener('page-favicon-updated', onFavicon)
    webview.addEventListener('did-start-loading', onLoadStart)
    webview.addEventListener('did-stop-loading', onLoadStop)
    webview.addEventListener('new-window', onNewWindow)

    return () => {
      webview.removeEventListener('dom-ready', onDomReady)
      webview.removeEventListener('page-title-updated', onTitleUpdate)
      webview.removeEventListener('did-navigate', onDidNavigate)
      webview.removeEventListener('did-navigate-in-page', onDidNavigate)
      webview.removeEventListener('page-favicon-updated', onFavicon)
      webview.removeEventListener('did-start-loading', onLoadStart)
      webview.removeEventListener('did-stop-loading', onLoadStop)
      webview.removeEventListener('new-window', onNewWindow)
      container.removeChild(webview)
      webviewRef.current = null
    }
  }, [])

  useImperativeHandle(ref, () => ({
    loadURL: (url: string) => {
      if (webviewRef.current) {
        setHasLoaded(true)
        webviewRef.current.loadURL(url)
      }
    },
    goBack: () => webviewRef.current?.goBack(),
    goForward: () => webviewRef.current?.goForward(),
    reload: () => webviewRef.current?.reload(),
    canGoBack: () => webviewRef.current?.canGoBack() ?? false,
    canGoForward: () => webviewRef.current?.canGoForward() ?? false,
  }))

  return (
    <div
      ref={containerRef}
      className="webview-container"
      style={{ display: isActive ? 'flex' : 'none' }}
    >
      {!hasLoaded && (
        <div className="new-tab-page">
          <h1>Pranav</h1>
          <p>AI-first browsing</p>
        </div>
      )}
    </div>
  )
})
