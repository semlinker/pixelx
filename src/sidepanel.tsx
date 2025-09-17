import React, { useState } from 'react'
import { CogIcon, XIcon, HeartIcon } from './components/icons'
import ChatInterface from './components/ChatInterface'
import AdvancedEditor from './components/AdvancedEditor'
import SavedImagesPage from './components/SavedImagesPage'
import ChatHistoryPage from './components/ChatHistoryPage'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import './style.css'
import './main.css'

type ViewMode = 'chat' | 'advanced' | 'saved' | 'history'

function SidePanelContent() {
  const [currentView, setCurrentView] = useState<ViewMode>('chat')
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const { theme, toggleTheme } = useTheme()

  const handleClose = () => {
    // 关闭侧边栏的逻辑
    console.log('关闭侧边栏')
  }

  const handleSettings = () => {
    try {
      // 打开 Options 页面
      chrome.runtime.openOptionsPage()
    } catch (error) {
      console.error('无法打开设置页面:', error)
      // 降级处理：在新标签页中打开设置
      window.open(chrome.runtime.getURL('options.html'), '_blank')
    }
  }

  const handleAdvancedMode = () => {
    setCurrentView('advanced')
  }

  const handleSavedImages = () => {
    setCurrentView('saved')
  }

  const handleChatHistory = () => {
    setCurrentView('history')
  }

  const handleSelectSession = (sessionId: string) => {
    // 设置当前会话ID并切换回聊天视图
    setCurrentSessionId(sessionId)
    setCurrentView('chat')
    console.log('切换到会话:', sessionId)
  }

  const handleBackToChat = () => {
    setCurrentView('chat')
  }

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      
      {/* 头部 */}
      <div className="relative glass-effect border-b border-border/50">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-primary rounded-2xl flex items-center justify-center neon-glow">
                <span className="text-white font-bold text-lg">PX</span>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-accent rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">PixelX</h1>
              <p className="text-sm text-muted-foreground">AI 图像编辑器</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {/* 主题切换按钮 */}
            <button
              onClick={toggleTheme}
              className="p-3 hover:bg-muted/50 rounded-xl transition-all duration-200 group"
              title={theme === 'light' ? '切换到暗黑模式' : '切换到亮色模式'}
            >
              {theme === 'light' ? (
                <svg className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
            <button
              onClick={handleClose}
              className="p-3 hover:bg-destructive/10 hover:text-destructive rounded-xl transition-all duration-200 group"
              title="关闭"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* 模式切换标签页 */}
        <div className="px-6 pb-4">
          <div className="flex space-x-1 bg-muted/30 rounded-xl p-1">
            <button
              onClick={handleBackToChat}
              className={`flex-1 px-2 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                currentView === 'chat'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center justify-center space-x-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span>聊天</span>
              </div>
            </button>
            <button
              onClick={handleChatHistory}
              className={`flex-1 px-2 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                currentView === 'history'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center justify-center space-x-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>历史</span>
              </div>
            </button>
            <button
              onClick={handleSavedImages}
              className={`flex-1 px-2 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                currentView === 'saved'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center justify-center space-x-1">
                <HeartIcon className="w-4 h-4" />
                <span>收藏</span>
              </div>
            </button>
            <button
              onClick={handleAdvancedMode}
              className={`flex-1 px-2 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                currentView === 'advanced'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center justify-center space-x-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>高级</span>
              </div>
            </button>
            <button
              onClick={handleSettings}
              className="flex-1 px-2 py-2 text-sm font-medium rounded-lg transition-all duration-200 text-muted-foreground hover:text-foreground hover:bg-muted/50 group"
              title="打开设置页面"
            >
              <div className="flex items-center justify-center space-x-1">
                <CogIcon className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
                <span>设置</span>
                <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {currentView === 'chat' && (
          <div className="flex-1 flex flex-col min-h-0">
            <ChatInterface 
              onProcessingChange={setIsProcessing}
              sessionId={currentSessionId || undefined}
            />
          </div>
        )}

        {currentView === 'history' && (
          <ChatHistoryPage onBack={handleBackToChat} onSelectSession={handleSelectSession} />
        )}

        {currentView === 'saved' && (
          <SavedImagesPage onBack={handleBackToChat} />
        )}


        {currentView === 'advanced' && (
          <AdvancedEditor onBack={handleBackToChat} />
        )}
      </div>
    </div>
  )
}

function SidePanel() {
  return (
    <ThemeProvider>
      <SidePanelContent />
    </ThemeProvider>
  )
}

export default SidePanel
