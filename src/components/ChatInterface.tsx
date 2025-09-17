import React, { useState, useRef, useEffect } from 'react'
import { BookmarkIcon, PaperAirplaneIcon, DownloadIcon, ClipboardCopyIcon, CloudUploadIcon, EyeIcon, SaveIcon, TrashIcon, XIcon, HeartIcon } from './icons'
import { aiService } from '../services/aiService'
import { downloadImage, copyImageToClipboard, uploadImage, convertFileToDataUrl, saveImageToStorage, getSavedImages, deleteSavedImage, toggleImageFavorite } from '../utils/imageUtils'
import { useToast } from './ui/use-toast'
import { Toaster } from './ui/toaster'
import { useConfirm } from './ui/use-confirm'
import { ConfirmDialog } from './ui/confirm-dialog'
import type { SavedImage } from '../services/imageStorageService'
import { chatHistoryService } from '../services/chatHistoryService'
import type { ChatMessage as ChatHistoryMessage } from '../services/chatHistoryService'

interface ChatMessage {
  id: string
  type: 'user' | 'ai'
  content: string
  imageUrl?: string
  timestamp: Date
  savedImageId?: string // 关联的已保存图片ID
}

interface ChatInterfaceProps {
  onProcessingChange: (isProcessing: boolean) => void
  sessionId?: string // 可选的会话ID，用于外部切换会话
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onProcessingChange, sessionId }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [hoveredImageId, setHoveredImageId] = useState<string | null>(null)
  const [showImageViewer, setShowImageViewer] = useState(false)
  const [viewerImageUrl, setViewerImageUrl] = useState('')
  const [savedImages, setSavedImages] = useState<SavedImage[]>([])
  const [savedImageIds, setSavedImageIds] = useState<Set<string>>(new Set())
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()
  const confirm = useConfirm()

  // 添加图片消息
  const addImageMessage = async (imageUrl: string, content: string) => {
    const imageMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: content,
      imageUrl: imageUrl,
      timestamp: new Date()
    }
    
    // 更新本地状态
    setMessages(prev => [...prev, imageMessage])
    
    // 确保有有效的会话ID
    let sessionId = currentSessionId
    if (!sessionId) {
      // 如果没有当前会话，获取或创建一个
      const currentSession = await chatHistoryService.getCurrentSession()
      if (currentSession) {
        sessionId = currentSession.id
        setCurrentSessionId(sessionId)
      } else {
        // 创建新会话
        const newSession = await chatHistoryService.createNewSession()
        sessionId = newSession.id
        setCurrentSessionId(sessionId)
      }
    }
    
    // 保存到历史记录
    if (sessionId) {
      const imageHistoryMessage: ChatHistoryMessage = {
        id: imageMessage.id,
        type: imageMessage.type,
        content: imageMessage.content,
        imageUrl: imageMessage.imageUrl, // 确保imageUrl字段被正确保存
        timestamp: imageMessage.timestamp.getTime(),
        savedImageId: imageMessage.savedImageId
      }
      console.log('保存图片消息到历史记录:', imageHistoryMessage)
      await chatHistoryService.addMessage(sessionId, imageHistoryMessage)
    } else {
      console.error('无法获取有效的会话ID，图片消息未保存到历史记录')
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 加载指定会话的消息
  const loadSessionMessages = async (targetSessionId: string) => {
    try {
      setIsLoadingHistory(true)
      
      // 切换到指定会话
      const session = await chatHistoryService.switchToSession(targetSessionId)
      if (session) {
        setCurrentSessionId(session.id)
        // 转换消息格式
        const convertedMessages: ChatMessage[] = session.messages.map(msg => ({
          id: msg.id,
          type: msg.type,
          content: msg.content,
          imageUrl: msg.imageUrl, // 确保imageUrl字段被正确转换
          timestamp: new Date(msg.timestamp),
          savedImageId: msg.savedImageId
        }))
        console.log('加载指定会话消息:', convertedMessages)
        setMessages(convertedMessages)
      } else {
        console.error('会话不存在:', targetSessionId)
        toast({
          title: "加载失败",
          description: "会话不存在",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('加载会话消息失败:', error)
      toast({
        title: "加载失败",
        description: "无法加载会话消息",
        variant: "destructive"
      })
    } finally {
      setIsLoadingHistory(false)
    }
  }

  // 加载聊天历史和已保存的图片
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoadingHistory(true)
        
        // 加载当前会话
        const currentSession = await chatHistoryService.getCurrentSession()
        if (currentSession) {
          setCurrentSessionId(currentSession.id)
          // 转换消息格式
          const convertedMessages: ChatMessage[] = currentSession.messages.map(msg => ({
            id: msg.id,
            type: msg.type,
            content: msg.content,
            imageUrl: msg.imageUrl, // 确保imageUrl字段被正确转换
            timestamp: new Date(msg.timestamp),
            savedImageId: msg.savedImageId
          }))
          console.log('加载聊天历史消息:', convertedMessages)
          setMessages(convertedMessages)
        } else {
          // 如果没有当前会话，创建新会话
          const newSession = await chatHistoryService.createNewSession()
          setCurrentSessionId(newSession.id)
          const convertedMessages: ChatMessage[] = newSession.messages.map(msg => ({
            id: msg.id,
            type: msg.type,
            content: msg.content,
            imageUrl: msg.imageUrl, // 确保imageUrl字段被正确转换
            timestamp: new Date(msg.timestamp),
            savedImageId: msg.savedImageId
          }))
          console.log('创建新会话消息:', convertedMessages)
          setMessages(convertedMessages)
        }
        
        // 加载已保存的图片
        const images = await getSavedImages()
        setSavedImages(images)
        setSavedImageIds(new Set(images.map(img => img.id)))
      } catch (error) {
        console.error('加载数据失败:', error)
        toast({
          title: "加载失败",
          description: "无法加载聊天历史，将创建新对话",
          variant: "destructive"
        })
        
        // 创建默认会话
        const newSession = await chatHistoryService.createNewSession()
        setCurrentSessionId(newSession.id)
        const convertedMessages: ChatMessage[] = newSession.messages.map(msg => ({
          id: msg.id,
          type: msg.type,
          content: msg.content,
          imageUrl: msg.imageUrl, // 确保imageUrl字段被正确转换
          timestamp: new Date(msg.timestamp),
          savedImageId: msg.savedImageId
        }))
        setMessages(convertedMessages)
      } finally {
        setIsLoadingHistory(false)
      }
    }
    
    loadData()
  }, [])

  // 监听外部传入的sessionId变化
  useEffect(() => {
    if (sessionId && sessionId !== currentSessionId) {
      console.log('切换到会话:', sessionId)
      loadSessionMessages(sessionId)
    }
  }, [sessionId])

  // 监听来自背景脚本的消息
  useEffect(() => {

    // 检查存储中是否有待处理的图片
    const checkPendingImage = async () => {
      try {
        const result = await chrome.storage.local.get(['pendingImageUrl', 'timestamp'])
        console.log('检查待处理图片:', result)
        if (result.pendingImageUrl && result.timestamp) {
          // 检查时间戳，如果图片是最近5秒内添加的，则处理它
          const now = Date.now()
          if (now - result.timestamp < 5000) {
            console.log('处理待处理图片:', result.pendingImageUrl)
            // 添加图片
            await addImageMessage(result.pendingImageUrl, '')
          } else {
            console.log('图片时间戳过期，跳过处理')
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
    if (!inputValue.trim() || isProcessing || !currentSessionId) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    }

    // 更新本地状态
    setMessages(prev => [...prev, userMessage])
    
    // 保存用户消息到历史记录
    const userHistoryMessage: ChatHistoryMessage = {
      id: userMessage.id,
      type: userMessage.type,
      content: userMessage.content,
      imageUrl: userMessage.imageUrl, // 确保imageUrl字段被正确保存
      timestamp: userMessage.timestamp.getTime(),
      savedImageId: userMessage.savedImageId
    }
    await chatHistoryService.addMessage(currentSessionId, userHistoryMessage)
    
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
        
        // 更新本地状态
        setMessages(prev => [...prev, aiMessage])
        
        // 保存AI消息到历史记录
        const aiHistoryMessage: ChatHistoryMessage = {
          id: aiMessage.id,
          type: aiMessage.type,
          content: aiMessage.content,
          imageUrl: aiMessage.imageUrl, // 确保imageUrl字段被正确保存
          timestamp: aiMessage.timestamp.getTime(),
          savedImageId: aiMessage.savedImageId
        }
        await chatHistoryService.addMessage(currentSessionId, aiHistoryMessage)
      } else {
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: result.error || '处理失败，请重试',
          timestamp: new Date()
        }
        
        // 更新本地状态
        setMessages(prev => [...prev, errorMessage])
        
        // 保存错误消息到历史记录
        const errorHistoryMessage: ChatHistoryMessage = {
          id: errorMessage.id,
          type: errorMessage.type,
          content: errorMessage.content,
          imageUrl: errorMessage.imageUrl, // 确保imageUrl字段被正确保存
          timestamp: errorMessage.timestamp.getTime(),
          savedImageId: errorMessage.savedImageId
        }
        await chatHistoryService.addMessage(currentSessionId, errorHistoryMessage)
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: '处理失败，请检查网络连接或 API 配置',
        timestamp: new Date()
      }
      
      // 更新本地状态
      setMessages(prev => [...prev, errorMessage])
      
      // 保存错误消息到历史记录
      const errorHistoryMessage: ChatHistoryMessage = {
        id: errorMessage.id,
        type: errorMessage.type,
        content: errorMessage.content,
        imageUrl: errorMessage.imageUrl, // 确保imageUrl字段被正确保存
        timestamp: errorMessage.timestamp.getTime(),
        savedImageId: errorMessage.savedImageId
      }
      await chatHistoryService.addMessage(currentSessionId, errorHistoryMessage)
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
        toast({
          title: "下载成功",
          description: "图片已下载到本地",
          variant: "success"
        })
      } else {
        toast({
          title: "下载失败",
          description: "没有可下载的图片",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('下载失败:', error)
      toast({
        title: "下载失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  const handleCopy = async () => {
    try {
      const lastAiMessage = messages.filter(m => m.type === 'ai' && m.imageUrl).pop()
      if (lastAiMessage?.imageUrl) {
        await copyImageToClipboard(lastAiMessage.imageUrl)
        toast({
          title: "复制成功",
          description: "图片已复制到剪贴板",
          variant: "success"
        })
      } else {
        toast({
          title: "复制失败",
          description: "没有可复制的图片",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error('复制失败:', error)
      toast({
        title: "复制失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  const handleUpload = async () => {
    try {
      const file = await uploadImage()
      const dataUrl = await convertFileToDataUrl(file)
      
      // 将上传的图片添加到聊天记录
      addImageMessage(dataUrl, '')
      toast({
        title: "上传成功",
        description: "图片已上传",
        variant: "success"
      })
    } catch (error) {
      console.error('上传失败:', error)
      toast({
        title: "上传失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  const handlePresetClick = (preset: string) => {
    setInputValue(preset)
  }

  // 查看大图
  const handleViewImage = (imageUrl: string) => {
    setViewerImageUrl(imageUrl)
    setShowImageViewer(true)
  }

  // 下载指定图片
  const handleDownloadImage = async (imageUrl: string) => {
    try {
      await downloadImage(imageUrl, `image-${Date.now()}.png`)
      toast({
        title: "下载成功",
        description: "图片已下载到本地",
        variant: "success"
      })
    } catch (error) {
      console.error('下载失败:', error)
      toast({
        title: "下载失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  // 复制指定图片
  const handleCopyImage = async (imageUrl: string) => {
    try {
      console.log('开始复制图片:', imageUrl)
      console.log('浏览器支持情况:', {
        clipboard: !!navigator.clipboard,
        clipboardItem: !!window.ClipboardItem,
        permissions: !!navigator.permissions
      })
      
      await copyImageToClipboard(imageUrl)
      toast({
        title: "复制成功",
        description: "图片已复制到剪贴板",
        variant: "success"
      })
    } catch (error) {
      console.error('复制失败:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      toast({
        title: "复制失败",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }

  // 删除消息
  const handleDeleteMessage = async (messageId: string) => {
    const confirmed = await confirm.confirm({
      title: '删除消息',
      description: '确定要删除这条消息吗？此操作无法撤销。',
      confirmText: '删除',
      cancelText: '取消',
      variant: 'destructive'
    })
    
    if (confirmed) {
      setMessages(prev => prev.filter(msg => msg.id !== messageId))
      toast({
        title: "删除成功",
        description: "消息已删除",
        variant: "success"
      })
    }
  }

  // 保存图片到本地存储
  const handleSaveImage = async (imageUrl: string, messageId?: string) => {
    try {
      // 查找对应的消息以获取提示词
      const message = messages.find(m => m.id === messageId)
      const prompt = message?.content || ''
      
      const savedImage = await saveImageToStorage(imageUrl, {
        prompt: prompt,
        name: `image-${Date.now()}`,
        tags: ['ai-generated']
      })
      
      // 更新消息关联的保存图片ID
      if (messageId) {
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, savedImageId: savedImage.id }
            : msg
        ))
      }
      
      // 更新已保存图片列表
      setSavedImages(prev => [savedImage, ...prev])
      setSavedImageIds(prev => new Set([...prev, savedImage.id]))
      
      toast({
        title: "保存成功",
        description: "图片已保存到本地存储",
        variant: "success"
      })
    } catch (error) {
      console.error('保存失败:', error)
      const errorMessage = error instanceof Error ? error.message : '保存失败，请重试'
      toast({
        title: "保存失败",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }

  // 切换图片收藏状态
  const handleToggleFavorite = async (imageId: string) => {
    try {
      const success = await toggleImageFavorite(imageId)
      if (success) {
        // 更新本地状态
        setSavedImages(prev => prev.map(img => 
          img.id === imageId 
            ? { ...img, isFavorite: !img.isFavorite }
            : img
        ))
        
        const image = savedImages.find(img => img.id === imageId)
        toast({
          title: image?.isFavorite ? "已取消收藏" : "已添加收藏",
          description: image?.isFavorite ? "图片已从收藏中移除" : "图片已添加到收藏",
          variant: "success"
        })
      }
    } catch (error) {
      console.error('切换收藏状态失败:', error)
      toast({
        title: "操作失败",
        description: "请重试",
        variant: "destructive"
      })
    }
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
      {/* 聊天历史 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {isLoadingHistory ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">加载聊天历史...</p>
            </div>
          </div>
        ) : (
          <>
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
                        <div 
                          className="relative group"
                          onMouseEnter={() => setHoveredImageId(message.id)}
                          onMouseLeave={() => setHoveredImageId(null)}
                        >
                          <img
                            src={message.imageUrl}
                            alt="AI 生成结果"
                            className="w-full max-w-md max-h-80 h-auto object-cover rounded-xl cursor-pointer hover:scale-[1.01] transition-transform duration-200 shadow-lg"
                            onClick={() => handleViewImage(message.imageUrl!)}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-xl transition-colors duration-200 flex items-center justify-center">
                            {/* 悬停时显示的操作按钮 */}
                            {hoveredImageId === message.id && (
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center space-x-2 shadow-lg">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleViewImage(message.imageUrl!)
                                  }}
                                  className="p-1.5 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                  title="查看大图"
                                >
                                  <EyeIcon className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDownloadImage(message.imageUrl!)
                                  }}
                                  className="p-1.5 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-md transition-colors"
                                  title="下载图片"
                                >
                                  <DownloadIcon className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleCopyImage(message.imageUrl!)
                                  }}
                                  className="p-1.5 text-gray-700 hover:text-purple-600 hover:bg-purple-50 rounded-md transition-colors"
                                  title="复制图片"
                                >
                                  <ClipboardCopyIcon className="w-4 h-4" />
                                </button>
                                {message.savedImageId ? (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      const savedImage = savedImages.find(img => img.id === message.savedImageId)
                                      if (savedImage) {
                                        handleToggleFavorite(savedImage.id)
                                      }
                                    }}
                                    className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                    title={savedImages.find(img => img.id === message.savedImageId)?.isFavorite ? "取消收藏" : "添加收藏"}
                                  >
                                    <HeartIcon 
                                      className="w-4 h-4" 
                                      filled={savedImages.find(img => img.id === message.savedImageId)?.isFavorite || false}
                                    />
                                  </button>
                                ) : (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleSaveImage(message.imageUrl!, message.id)
                                    }}
                                    className="p-1.5 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors"
                                    title="保存到本地存储"
                                  >
                                    <SaveIcon className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDeleteMessage(message.id)
                                  }}
                                  className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                  title="删除消息"
                                >
                                  <TrashIcon className="w-4 h-4" />
                                </button>
                              </div>
                            )}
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
          </>
        )}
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

      {/* 图片查看器 */}
      {showImageViewer && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowImageViewer(false)}>
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            <img
              src={viewerImageUrl}
              alt="大图预览"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setShowImageViewer(false)}
              className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
      <Toaster />
      <ConfirmDialog
        open={confirm.isOpen}
        onOpenChange={confirm.setIsOpen}
        title={confirm.options.title}
        description={confirm.options.description}
        onConfirm={confirm.handleConfirm}
        onCancel={confirm.handleCancel}
        confirmText={confirm.options.confirmText}
        cancelText={confirm.options.cancelText}
        variant={confirm.options.variant}
      />
    </div>
  )
}

export default ChatInterface
