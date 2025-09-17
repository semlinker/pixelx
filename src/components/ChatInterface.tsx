import React, { useState, useEffect } from 'react'
import { useToast } from './ui/use-toast'
import { Toaster } from './ui/toaster'
import { ConfirmDialog } from './ui/confirm-dialog'
import { useChatMessages } from '../hooks/useChatMessages'
import { useImageOperations } from '../hooks/useImageOperations'
import { useAIService } from '../hooks/useAIService'
import { usePendingImage } from '../hooks/usePendingImage'
import { settingsService } from '../services/settingsService'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import ImageViewer from './ImageViewer'

interface ChatInterfaceProps {
  onProcessingChange: (isProcessing: boolean) => void
  sessionId?: string // 可选的会话ID，用于外部切换会话
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onProcessingChange, sessionId }) => {
  const [inputValue, setInputValue] = useState('')
  const { toast } = useToast()

  // 使用自定义hooks
  const {
    messages,
    currentSessionId,
    isLoadingHistory,
    messagesEndRef,
    addImageMessage,
    addTextMessage,
    addAIMessage,
    deleteMessage,
    updateMessageSavedImageId,
    loadChatHistory
  } = useChatMessages({ sessionId, onProcessingChange })

  const {
    savedImages,
    savedImageIds,
    hoveredImageId,
    setHoveredImageId,
    showImageViewer,
    viewerImageUrl,
    downloadImageFile,
    copyImage,
    uploadImageFile,
    viewImage,
    closeImageViewer,
    saveImage,
    toggleFavorite
  } = useImageOperations()

  const { isProcessing, processImage } = useAIService()

  // 监听待处理图片
  usePendingImage(async (imageUrl) => {
    await addImageMessage(imageUrl, '')
  })

  // 初始化加载聊天历史
  useEffect(() => {
    loadChatHistory().catch((error) => {
      console.error('加载聊天历史失败:', error)
      toast({
        title: "加载失败",
        description: "无法加载聊天历史，将创建新对话",
        variant: "destructive"
      })
    })
  }, [])

  // 监听处理状态变化
  useEffect(() => {
    onProcessingChange(isProcessing)
  }, [isProcessing, onProcessingChange])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isProcessing || !currentSessionId) return

    const prompt = inputValue
    setInputValue('')

    try {
      // 添加用户消息
      await addTextMessage(prompt)

      // 获取最新的用户图片
      const lastUserImage = messages
        .filter(m => m.type === 'user' && m.imageUrl)
        .pop()?.imageUrl

      // 调用 AI 服务
      const result = await processImage(prompt, lastUserImage)

      if (result.success && result.imageUrl) {
        await addAIMessage(result.content, result.imageUrl)
      } else {
        await addAIMessage(result.error || '处理失败，请重试')
      }
    } catch (error) {
      console.error('发送消息失败:', error)
      await addAIMessage('处理失败，请检查网络连接或 API 配置')
    }
  }

  const handleUpload = async () => {
    try {
      const dataUrl = await uploadImageFile()
      await addImageMessage(dataUrl, '')
      toast({
        title: "上传成功",
        description: "图片已上传",
        variant: "success"
      })
    } catch (error) {
      console.error('上传失败:', error)
    }
  }

  const handleSaveImage = async (imageUrl: string, messageId: string) => {
    try {
      const message = messages.find(m => m.id === messageId)
      const prompt = message?.content || ''
      
      const savedImage = await saveImage(imageUrl, prompt)
      
      // 更新消息关联的保存图片ID
      updateMessageSavedImageId(messageId, savedImage.id)
    } catch (error) {
      console.error('保存失败:', error)
    }
  }

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "复制成功",
        description: "文本已复制到剪贴板",
        variant: "success"
      })
    } catch (error) {
      console.error('复制失败:', error)
      toast({
        title: "复制失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  const [presets, setPresets] = useState<string[]>([])

  // 加载预设提示词
  useEffect(() => {
    const loadPresets = async () => {
      try {
        const settings = await settingsService.loadSettings()
        const presetNames = settings.presetPrompts.map(prompt => prompt.name)
        setPresets(presetNames)
      } catch (error) {
        console.error('加载预设提示词失败:', error)
        // 使用默认预设
        setPresets([
          '转为水彩风格',
          '添加电影感光效',
          '背景虚化',
          '黑白滤镜',
          '复古色调'
        ])
      }
    }
    
    loadPresets()
  }, [])

  return (
    <div className="flex flex-col h-full">
      <MessageList
        messages={messages}
        isLoading={isLoadingHistory}
        hoveredImageId={hoveredImageId}
        savedImageIds={savedImageIds}
        savedImages={savedImages}
        onImageHover={setHoveredImageId}
        onViewImage={viewImage}
        onDownloadImage={downloadImageFile}
        onCopyImage={copyImage}
        onCopyText={handleCopyText}
        onSaveImage={handleSaveImage}
        onToggleFavorite={toggleFavorite}
        onDeleteMessage={deleteMessage}
        messagesEndRef={messagesEndRef}
      />

      <ChatInput
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSendMessage}
        onUpload={handleUpload}
        disabled={isProcessing}
        presets={presets}
      />

      <ImageViewer
        isOpen={showImageViewer}
        imageUrl={viewerImageUrl}
        onClose={closeImageViewer}
      />

      <Toaster />
    </div>
  )
}

export default ChatInterface
