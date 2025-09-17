import React, { useState, useRef, useEffect } from 'react'
import { BookmarkIcon, PaperAirplaneIcon, DownloadIcon, ClipboardCopyIcon, CloudUploadIcon } from './icons'
import { aiService } from '../services/aiService'
import { downloadImage, copyImageToClipboard, uploadImage, convertFileToDataUrl } from '../utils/imageUtils'

interface ChatMessage {
  id: string
  type: 'user' | 'ai'
  content: string
  imageUrl?: string
  timestamp: Date
}

interface ChatInterfaceProps {
  onProcessingChange: (isProcessing: boolean) => void
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onProcessingChange }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: '欢迎使用 PixelX！请上传一张图片，然后用自然语言描述您想要的编辑效果。我可以帮您进行各种图像编辑，比如风格转换、背景替换、色彩调整等。',
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 添加图片消息
  const addImageMessage = (imageUrl: string, content: string) => {
    const imageMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: content,
      imageUrl: imageUrl,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, imageMessage])
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 监听来自背景脚本的消息
  useEffect(() => {

    // 检查存储中是否有待处理的图片
    const checkPendingImage = async () => {
      try {
        const result = await chrome.storage.local.get(['pendingImageUrl', 'timestamp'])
        if (result.pendingImageUrl && result.timestamp) {
          // 检查时间戳，如果图片是最近5秒内添加的，则处理它
          const now = Date.now()
          if (now - result.timestamp < 5000) {
            // 添加图片
            addImageMessage(result.pendingImageUrl, '')
          }
          // 无论是否处理，都清除存储的图片，避免重复处理
          chrome.storage.local.remove(['pendingImageUrl', 'timestamp'])
        }
      } catch (error) {
        console.error('检查待处理图片失败:', error)
      }
    }

    // 监听存储变化
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
      if (areaName === 'local' && changes.pendingImageUrl && changes.pendingImageUrl.newValue) {
        console.log('检测到新的待处理图片:', changes.pendingImageUrl.newValue)
        // 延迟一点时间，确保存储完全更新
        setTimeout(() => {
          checkPendingImage()
        }, 100)
      }
    }

    // 页面加载时检查待处理图片
    checkPendingImage()

    // 监听存储变化
    chrome.storage.onChanged.addListener(handleStorageChange)

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange)
    }
  }, [])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isProcessing) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const prompt = inputValue
    setInputValue('')
    setIsProcessing(true)
    onProcessingChange(true)

    try {
      // 获取最新的用户图片
      const lastUserImage = messages
        .filter(m => m.type === 'user' && m.imageUrl)
        .pop()?.imageUrl

      // 调用 AI 服务
      const result = await aiService.editImage({
        prompt: prompt,
        imageUrl: lastUserImage // 使用最新的用户图片
      })

      if (result.success && result.imageUrl) {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: '已为您生成编辑后的图片',
          imageUrl: result.imageUrl,
          timestamp: new Date()
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: result.error || '处理失败，请重试',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: '处理失败，请检查网络连接或 API 配置',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsProcessing(false)
      onProcessingChange(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleDownload = async () => {
    try {
      // 获取最新的 AI 生成图片
      const lastAiMessage = messages.filter(m => m.type === 'ai' && m.imageUrl).pop()
      if (lastAiMessage?.imageUrl) {
        await downloadImage(lastAiMessage.imageUrl, `image-dream-${Date.now()}.png`)
      } else {
        alert('没有可下载的图片')
      }
    } catch (error) {
      console.error('下载失败:', error)
      alert('下载失败，请重试')
    }
  }

  const handleCopy = async () => {
    try {
      const lastAiMessage = messages.filter(m => m.type === 'ai' && m.imageUrl).pop()
      if (lastAiMessage?.imageUrl) {
        await copyImageToClipboard(lastAiMessage.imageUrl)
        alert('图片已复制到剪贴板')
      } else {
        alert('没有可复制的图片')
      }
    } catch (error) {
      console.error('复制失败:', error)
      alert('复制失败，请重试')
    }
  }

  const handleUpload = async () => {
    try {
      const file = await uploadImage()
      const dataUrl = await convertFileToDataUrl(file)
      
      // 将上传的图片添加到聊天记录
      addImageMessage(dataUrl, '')
    } catch (error) {
      console.error('上传失败:', error)
      alert('上传失败，请重试')
    }
  }

  const handlePresetClick = (preset: string) => {
    setInputValue(preset)
  }

  const presets = [
    '转为水彩风格',
    '添加电影感光效',
    '背景虚化',
    '黑白滤镜',
    '复古色调'
  ]

  return (
    <div className="flex flex-col h-full">
      {/* 工具栏 */}
      <div className="flex items-center justify-between p-4 glass-effect border-b border-border/50">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-gradient-accent rounded-full animate-pulse" />
          <span className="text-sm font-medium text-foreground">AI 聊天助手</span>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleDownload}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card hover:bg-muted/50 text-foreground transition-all duration-200 hover:border-primary/50 group"
            title="下载图片"
          >
            <DownloadIcon className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
            <span>下载</span>
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card hover:bg-muted/50 text-foreground transition-all duration-200 hover:border-primary/50 group"
            title="复制图片"
          >
            <ClipboardCopyIcon className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
            <span>复制</span>
          </button>
          <button
            onClick={handleUpload}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card hover:bg-muted/50 text-foreground transition-all duration-200 hover:border-primary/50 group"
            title="上传图片"
          >
            <CloudUploadIcon className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
            <span>上传</span>
          </button>
        </div>
      </div>

      {/* 聊天历史 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-2xl ${message.type === 'user' ? 'ml-12' : 'mr-12'}`}>
              <div className="flex items-start space-x-3">
                {message.type === 'ai' && (
                  <div className="w-8 h-8 bg-gradient-accent rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div
                    className={`rounded-2xl ${
                      message.type === 'user'
                        ? 'bg-gradient-primary text-white'
                        : 'tech-card text-foreground'
                    } ${
                      message.imageUrl && !message.content.trim() 
                        ? 'p-0 overflow-hidden' 
                        : 'px-4 py-3'
                    }`}
                  >
                    {message.content.trim() && (
                      <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{message.content}</p>
                    )}
                    {message.imageUrl && (
                      <div className={message.content.trim() ? 'mt-3' : ''}>
                        <div className="relative group">
                          <img
                            src={message.imageUrl}
                            alt="AI 生成结果"
                            className="w-full max-w-md max-h-80 h-auto object-cover rounded-xl cursor-pointer hover:scale-[1.01] transition-transform duration-200 shadow-lg"
                            onClick={() => console.log('切换到该版本')}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 rounded-xl transition-colors duration-200 flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 text-xs font-medium text-gray-800">
                              点击查看大图
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 ml-4">
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
                {message.type === 'user' && (
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="p-4 glass-effect border-t border-border/50">
        <div className="max-w-4xl mx-auto">
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
                placeholder="用自然语言描述你的编辑要求..."
                className="w-full px-4 py-3 pr-16 rounded-2xl border border-border bg-card text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 min-h-[52px] max-h-32"
                rows={1}
                disabled={isProcessing}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement
                  target.style.height = 'auto'
                  target.style.height = Math.min(target.scrollHeight, 128) + 'px'
                }}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex space-x-1">
                <div className="relative group">
                  <button
                    className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/50"
                    title="预设提示词"
                  >
                    <BookmarkIcon className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-full right-0 mb-2 w-56 tech-card opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                    <div className="p-3">
                      <p className="text-xs text-muted-foreground mb-3 font-medium">预设提示词</p>
                      <div className="space-y-1">
                        {presets.map((preset, index) => (
                          <button
                            key={index}
                            onClick={() => handlePresetClick(preset)}
                            className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isProcessing}
              className="tech-button px-4 py-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none self-end"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <PaperAirplaneIcon className="w-4 h-4" />
              )}
            </button>
          </div>
          <div className="mt-2 text-xs text-muted-foreground text-center">
            按 Enter 发送，Shift + Enter 换行
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatInterface
