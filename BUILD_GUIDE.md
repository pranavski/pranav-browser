# Pranav Browser — Build Guide

A step-by-step guide to building an AI-first minimal desktop browser with Electron, React, TypeScript, and Ollama.

---

## Prerequisites

Make sure you have these installed:

- **Node.js** (v18+): https://nodejs.org
- **Git**: https://git-scm.com
- **Ollama** (for AI features): https://ollama.com
  - After installing, run: `ollama pull llama3.2`

Verify everything works:
```bash
node --version
npm --version
git --version
ollama --version
```

---

## Step 1: Project Setup

### 1.1 Create the project folder and initialize npm
```bash
mkdir pranav-browser
cd pranav-browser
npm init -y
```

### 1.2 Install dependencies
```bash
npm install react react-dom
npm install -D typescript @types/react @types/react-dom @vitejs/plugin-react vite vite-plugin-electron vite-plugin-electron-renderer electron electron-builder
```

### 1.3 Create the folder structure
```bash
mkdir -p electron src/components src/hooks src/styles src/types resources
```

Your project should look like:
```
pranav-browser/
├── package.json
├── electron/          # Electron main process code
├── src/               # React renderer code
│   ├── components/
│   ├── hooks/
│   ├── styles/
│   └── types/
└── resources/         # App icons etc.
```

---

## Step 2: Configuration Files

### 2.1 Edit `package.json`

Open `package.json` and replace the contents with:
- Set `"main": "dist-electron/main.js"`
- Add these scripts:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "electron:dev": "vite build && electron .",
    "electron:build": "vite build && electron-builder"
  }
}
```

The full `package.json` is provided in the repo as a reference.

### 2.2 Create `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src", "electron"]
}
```

### 2.3 Create `vite.config.ts`

This is the trickiest config file. It needs to:
1. Use `@vitejs/plugin-react` for React/JSX
2. Use `vite-plugin-electron` to build the Electron main + preload scripts
3. Use `vite-plugin-electron-renderer` so the renderer can use Node APIs via the preload

**Key points:**
- The `root` is set to `src` (where `index.html` lives)
- Electron entry paths must be **absolute** (use `path.resolve(__dirname, ...)`) because `root: 'src'` changes relative path resolution
- Both `electron/main.ts` and `electron/preload.ts` get their own build config

See `vite.config.ts` in the repo for the full file.

---

## Step 3: Electron Main Process

These files run in Node.js (not the browser). They control the window, handle IPC, and talk to Ollama.

### 3.1 `electron/main.ts` — Main process

This file:
- Creates a **frameless** `BrowserWindow` (no native title bar)
- Enables `webviewTag: true` so we can embed web pages
- Loads the Vite dev server URL in dev, or the built `dist/index.html` in production
- Sets up IPC handlers for window controls (minimize/maximize/close)
- Sets up IPC handlers for Ollama chat (streaming + non-streaming)

**Important details:**
- `frame: false` removes the native window chrome — we'll build our own title bar in React
- `contextIsolation: true` + `nodeIntegration: false` is the secure default — we expose only specific APIs via the preload script
- The `VITE_DEV_SERVER_URL` env var is set automatically by `vite-plugin-electron`

### 3.2 `electron/preload.ts` — Bridge between main and renderer

This file uses `contextBridge.exposeInMainWorld` to create a `window.electronAPI` object that the React code can use. It exposes:
- `minimize()`, `maximize()`, `close()` — window controls
- `ollamaChat()`, `ollamaChatStream()` — talk to Ollama
- `ollamaModels()` — list available models
- `onStreamChunk()`, `onStreamEnd()`, `onStreamError()` — streaming listeners

**Key concept:** The preload script is the ONLY way the renderer (React) can talk to the main process. Never expose Node.js directly to the renderer.

### 3.3 `electron/ollama.ts` — Ollama HTTP client

Simple HTTP wrapper around Ollama's REST API:
- `chatWithOllama(messages, model)` — non-streaming chat
- `getModels()` — fetches available models from `http://localhost:11434/api/tags`

---

## Step 4: Types and Styles

### 4.1 `src/types/index.ts`

Define shared TypeScript types:
- `TabData` — id, url, title, favicon, isLoading
- `ChatMessage` — id, role (user/assistant), content
- `ElectronAPI` — type for `window.electronAPI`
- Global declaration to extend `Window` with `electronAPI`

### 4.2 `src/styles/global.css`

CSS variables for theming (light/dark), plus styles for every component. Key design tokens:

```css
:root {
  --bg: #fafafa;
  --surface: #ffffff;
  --border: #e5e5e5;
  --text: #1a1a1a;
  --accent: #0066ff;
}

.dark {
  --bg: #1a1a1a;
  --surface: #242424;
  --border: #333333;
  --text: #e5e5e5;
}
```

The CSS uses simple classes (`.titlebar`, `.tabbar`, `.tab`, `.addressbar`, etc.) — no CSS modules or Tailwind for simplicity.

---

## Step 5: React Components

### 5.1 `src/index.html` — Entry HTML

Minimal HTML with just a `<div id="root">` and a script tag pointing to `main.tsx`. **Do NOT add a Content-Security-Policy meta tag** — it will block Vite's dev server WebSocket connection. Let Electron handle CSP if needed.

### 5.2 `src/main.tsx` — React entry

Standard React 18 entry: `ReactDOM.createRoot(document.getElementById('root')!).render(<App />)`

### 5.3 `src/components/TitleBar.tsx`

Custom window title bar with:
- `-webkit-app-region: drag` CSS on the bar (makes it draggable)
- `-webkit-app-region: no-drag` on buttons (so they're clickable)
- App name ("Pranav") on the left
- AI toggle button in the middle area
- Minimize / Maximize / Close buttons on the right
- Buttons call `window.electronAPI.minimize()` etc.

### 5.4 `src/components/Tab.tsx` and `src/components/TabBar.tsx`

**Tab.tsx** — Single tab showing:
- A loading spinner OR favicon OR generic icon
- Truncated title
- Close button (visible on hover via CSS)

**TabBar.tsx** — Horizontal strip of tabs + "Add tab" button

### 5.5 `src/components/AddressBar.tsx`

Combined URL bar and search bar:
- Back / Forward / Reload buttons on the left
- Rounded text input that takes URLs or search queries
- `normalizeInput()` function that detects if input is a URL or search query:
  - Starts with `http://` or `https://` → use as-is
  - Looks like a domain (`example.com`) → prepend `https://`
  - Otherwise → Google search URL
- Syncs display to current URL when not focused
- Selects all text on focus for easy replacement

### 5.6 `src/components/WebView.tsx` — The core browser engine

This is the most complex component. It wraps Electron's `<webview>` tag.

**Architecture (important!):**
- Use `forwardRef` + `useImperativeHandle` to expose navigation methods (`loadURL`, `goBack`, `goForward`, `reload`)
- Create the `<webview>` element **imperatively** with `document.createElement('webview')` in a `useEffect` — do NOT use JSX `<webview src={url}>` because React's re-rendering will fight with the webview's internal navigation state
- Attach event listeners once: `page-title-updated`, `did-navigate`, `page-favicon-updated`, `did-start-loading`, `did-stop-loading`, `new-window`
- Use a `callbacksRef` pattern to avoid re-registering listeners when callbacks change

**Why imperative?** If you put `<webview src={tab.url} />` in JSX, every time the URL state updates (from navigation events), React will try to set the `src` attribute again, causing double-loads and infinite loops.

### 5.7 `src/components/AISidebar.tsx`

Slide-in panel with:
- Header with title, model selector dropdown, clear chat button
- Scrollable message list
- Empty state with quick action buttons ("Summarize page", "Explain page")
- Warning when Ollama isn't detected
- Input area with text field and send button
- Auto-scrolls to bottom on new messages

### 5.8 `src/components/AIChatMessage.tsx`

Simple message bubble: user messages are blue (accent color, right-aligned), assistant messages are on the left with a border.

---

## Step 6: Hooks

### 6.1 `src/hooks/useTabs.ts`

Tab state management:
- `tabs` array, `activeTabId` string
- `addTab(url?)` — creates a new tab and switches to it
- `closeTab(id)` — removes tab (if last tab, creates a fresh one instead)
- `updateTab(id, updates)` — partial update a tab's data
- `switchTab(id)` — change active tab

### 6.2 `src/hooks/useAI.ts`

Ollama chat integration:
- Manages `messages` array, `isStreaming` state, selected `model`
- Fetches available models on mount
- `sendMessage(content)`:
  1. Adds user message to array
  2. Adds empty assistant message
  3. Sets up IPC stream listeners (`onStreamChunk`, `onStreamEnd`, `onStreamError`)
  4. Calls `ollamaChatStream` with full message history
  5. Updates assistant message content as chunks arrive
- `clearChat()` resets everything

---

## Step 7: `src/App.tsx` — Putting it all together

The root component orchestrates everything:
1. Uses `useTabs` for tab state
2. Keeps a `Map` of `React.RefObject<WebViewHandle>` — one ref per tab
3. When user types a URL → calls `webviewRef.current.loadURL(url)`
4. Keyboard shortcuts:
   - `Ctrl+T` — new tab
   - `Ctrl+W` — close tab
   - `Ctrl+L` — focus address bar
   - `Ctrl+R` — reload
   - `Ctrl+Shift+A` — toggle AI sidebar
   - `Ctrl+Tab` — next tab

Layout (top to bottom):
```
TitleBar
TabBar
AddressBar
┌─────────────────────────┬──────────┐
│  WebView (flex: 1)      │ AISidebar│
│                         │ (380px)  │
└─────────────────────────┴──────────┘
```

---

## Step 8: Run It

### Development
```bash
npm run dev
```
This starts Vite's dev server AND launches Electron. The `vite-plugin-electron` handles everything — hot reload for the React code, rebuilds for the Electron code.

### Production build
```bash
npm run build
```

---

## Step 9: Common Issues & Debugging

### Window opens but is blank/white
- Open DevTools: add `mainWindow.webContents.openDevTools()` in `electron/main.ts` after `loadURL`
- Check the Console tab for errors
- Make sure you did NOT add a CSP meta tag in `index.html` — it blocks Vite's WebSocket

### Webview doesn't load pages
- Make sure `webviewTag: true` is set in `webPreferences`
- Make sure you're using `document.createElement('webview')` (imperative) not JSX `<webview src=...>` (declarative)
- Check that `allowpopups` attribute is set

### Ollama not working
- Make sure Ollama is running: `ollama serve`
- Test it: `curl http://localhost:11434/api/tags`
- Make sure you've pulled a model: `ollama pull llama3.2`

### Multiple electron.exe processes pile up
- Kill them: `taskkill /F /IM electron.exe` (Windows)
- This happens if you Ctrl+C the dev server without it cleaning up properly

### Navigation causes double-loads or infinite loops
- This means you're using `<webview src={url}>` in JSX and updating `url` state from navigation events. Use the imperative ref pattern instead (see Step 5.6).

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│  Electron Main Process (electron/main.ts)       │
│  - Creates BrowserWindow                        │
│  - IPC handlers for window controls             │
│  - IPC handlers for Ollama API calls            │
│  - Uses electron/ollama.ts for HTTP requests    │
├─────────────────────────────────────────────────┤
│  Preload (electron/preload.ts)                  │
│  - contextBridge exposes window.electronAPI     │
├─────────────────────────────────────────────────┤
│  Renderer / React (src/)                        │
│  - App.tsx orchestrates everything              │
│  - Components render the UI                     │
│  - Hooks manage state (tabs, AI chat)           │
│  - Calls window.electronAPI for IPC             │
│  - <webview> tags render web content            │
└─────────────────────────────────────────────────┘
         │                        │
         ▼                        ▼
   Web Pages               Ollama (localhost:11434)
   (via webview)            (local LLM)
```

---

## Key Lessons

1. **Never use `<webview src={url}>` in React JSX** — create it imperatively and use `loadURL()`. React's reconciliation and webview's internal state will conflict.

2. **The preload script is your security boundary** — only expose what you need. Never enable `nodeIntegration`.

3. **`-webkit-app-region: drag`** makes elements draggable as a window title bar. Put `-webkit-app-region: no-drag` on clickable children.

4. **Vite + Electron** works great with `vite-plugin-electron` — it handles dev server URLs, hot reload, and building both processes.

5. **Ollama streaming** uses newline-delimited JSON. Read line by line, parse each, and send chunks to the renderer via IPC.

6. **Don't add CSP meta tags in the HTML** when using Vite dev server — it blocks the WebSocket connection needed for HMR.
