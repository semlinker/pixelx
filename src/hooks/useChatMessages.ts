import { useState, useRef, useEffect } from 'react'
import { chatHistoryService } from '../services/chatHistoryService'
import type { ChatMessage as ChatHistoryMessage } from '../services/chatHistoryService'
import { useToast } from '../components/ui/use-toast'

export interface ChatMessage {
  id: string
  type: 'user' | 'ai'
  content: string
  imageUrl?: string
  timestamp: Date
  savedImageId?: string
}

export interface UseChatMessagesProps {
  sessionId?: string
  onProcessingChange: (isProcessing: boolean) => void
}

export const useChatMessages = ({ sessionId, onProcessingChange }: UseChatMessagesProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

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
    let targetSessionId = currentSessionId
    if (!targetSessionId) {
      // 如果没有当前会话，获取或创建一个
      const currentSession = await chatHistoryService.getCurrentSession()
      if (currentSession) {
        targetSessionId = currentSession.id
        setCurrentSessionId(targetSessionId)
      } else {
        // 创建新会话
        const newSession = await chatHistoryService.createNewSession()
        targetSessionId = newSession.id
        setCurrentSessionId(targetSessionId)
      }
    }
    
    // 保存到历史记录
    if (targetSessionId) {
      const imageHistoryMessage: ChatHistoryMessage = {
        id: imageMessage.id,
        type: imageMessage.type,
        content: imageMessage.content,
        imageUrl: imageMessage.imageUrl,
        timestamp: imageMessage.timestamp.getTime(),
        savedImageId: imageMessage.savedImageId
      }
      console.log('保存图片消息到历史记录:', imageHistoryMessage)
      await chatHistoryService.addMessage(targetSessionId, imageHistoryMessage)
    } else {
      console.error('无法获取有效的会话ID，图片消息未保存到历史记录')
    }
  }

  // 添加文本消息
  const addTextMessage = async (content: string) => {
    if (!content.trim() || !currentSessionId) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: content,
      timestamp: new Date()
    }

    // 更新本地状态
    setMessages(prev => [...prev, userMessage])
    
    // 保存用户消息到历史记录
    const userHistoryMessage: ChatHistoryMessage = {
      id: userMessage.id,
      type: userMessage.type,
      content: userMessage.content,
      imageUrl: userMessage.imageUrl,
      timestamp: userMessage.timestamp.getTime(),
      savedImageId: userMessage.savedImageId
    }
    await chatHistoryService.addMessage(currentSessionId, userHistoryMessage)
  }

  // 添加AI消息
  const addAIMessage = async (content: string, imageUrl?: string) => {
    if (!currentSessionId) return

    const aiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: content,
      imageUrl: imageUrl,
      timestamp: new Date()
    }
    
    // 更新本地状态
    setMessages(prev => [...prev, aiMessage])
    
    // 保存AI消息到历史记录
    const aiHistoryMessage: ChatHistoryMessage = {
      id: aiMessage.id,
      type: aiMessage.type,
      content: aiMessage.content,
      imageUrl: aiMessage.imageUrl,
      timestamp: aiMessage.timestamp.getTime(),
      savedImageId: aiMessage.savedImageId
    }
    await chatHistoryService.addMessage(currentSessionId, aiHistoryMessage)
  }

  // 删除消息
  const deleteMessage = async (messageId: string) => {
    if (!currentSessionId) {
      console.error('无法删除消息：没有当前会话ID')
      toast({
        title: "删除失败",
        description: "无法删除消息：没有当前会话",
        variant: "destructive"
      })
      return
    }

    try {
      // 先从历史记录中删除
      const success = await chatHistoryService.deleteMessage(currentSessionId, messageId)
      
      if (success) {
        // 删除成功后更新本地状态
        setMessages(prev => prev.filter(msg => msg.id !== messageId))
        console.log('消息删除成功:', messageId)
        toast({
          title: "删除成功",
          description: "消息已删除",
          variant: "success"
        })
      } else {
        console.error('从历史记录中删除消息失败:', messageId)
        // 即使历史记录删除失败，也更新本地状态，避免UI不一致
        setMessages(prev => prev.filter(msg => msg.id !== messageId))
        toast({
          title: "删除成功",
          description: "消息已从界面中删除",
          variant: "success"
        })
      }
    } catch (error) {
      console.error('删除消息失败:', error)
      // 即使出错也更新本地状态，避免UI不一致
      setMessages(prev => prev.filter(msg => msg.id !== messageId))
      toast({
        title: "删除成功",
        description: "消息已从界面中删除",
        variant: "success"
      })
    }
  }

  // 更新消息的保存图片ID
  const updateMessageSavedImageId = (messageId: string, savedImageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, savedImageId }
        : msg
    ))
  }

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
          imageUrl: msg.imageUrl,
          timestamp: new Date(msg.timestamp),
          savedImageId: msg.savedImageId
        }))
        console.log('加载指定会话消息:', convertedMessages)
        setMessages(convertedMessages)
      } else {
        console.error('会话不存在:', targetSessionId)
        throw new Error('会话不存在')
      }
    } catch (error) {
      console.error('加载会话消息失败:', error)
      throw error
    } finally {
      setIsLoadingHistory(false)
    }
  }

  // 加载聊天历史
  const loadChatHistory = async () => {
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
          imageUrl: msg.imageUrl,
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
          imageUrl: msg.imageUrl,
          timestamp: new Date(msg.timestamp),
          savedImageId: msg.savedImageId
        }))
        console.log('创建新会话消息:', convertedMessages)
        setMessages(convertedMessages)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      throw error
    } finally {
      setIsLoadingHistory(false)
    }
  }

  // 监听外部传入的sessionId变化
  useEffect(() => {
    if (sessionId && sessionId !== currentSessionId) {
      console.log('切换到会话:', sessionId)
      loadSessionMessages(sessionId).catch(console.error)
    }
  }, [sessionId])

  return {
    messages,
    currentSessionId,
    isLoadingHistory,
    messagesEndRef,
    addImageMessage,
    addTextMessage,
    addAIMessage,
    deleteMessage,
    updateMessageSavedImageId,
    loadSessionMessages,
    loadChatHistory
  }
}
