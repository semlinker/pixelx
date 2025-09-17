// 聊天历史管理服务

export interface ChatMessage {
  id: string
  type: 'user' | 'ai'
  content: string
  imageUrl?: string
  timestamp: number
  savedImageId?: string
}

export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
  isActive?: boolean
}

class ChatHistoryService {
  private readonly STORAGE_KEY = 'pixelx_chat_history'
  private readonly CURRENT_SESSION_KEY = 'pixelx_current_session'
  private readonly MAX_SESSIONS = 50 // 最多保存50个会话
  private readonly MAX_MESSAGES_PER_SESSION = 1000 // 每个会话最多1000条消息

  // 获取所有聊天会话
  async getChatSessions(): Promise<ChatSession[]> {
    try {
      const result = await chrome.storage.local.get([this.STORAGE_KEY])
      const sessions = result[this.STORAGE_KEY] || []
      return sessions.sort((a: ChatSession, b: ChatSession) => b.updatedAt - a.updatedAt)
    } catch (error) {
      console.error('获取聊天会话失败:', error)
      return []
    }
  }

  // 获取当前活跃的会话
  async getCurrentSession(): Promise<ChatSession | null> {
    try {
      const result = await chrome.storage.local.get([this.CURRENT_SESSION_KEY])
      return result[this.CURRENT_SESSION_KEY] || null
    } catch (error) {
      console.error('获取当前会话失败:', error)
      return null
    }
  }

  // 创建新的聊天会话
  async createNewSession(): Promise<ChatSession> {
    const newSession: ChatSession = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: '新对话',
      messages: [
        {
          id: '1',
          type: 'ai',
          content: '欢迎使用 PixelX！你可以使用自然语言，轻松实现图像编辑，比如风格转换、背景替换、色彩调整等。',
          timestamp: Date.now()
        }
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isActive: true
    }

    try {
      // 获取现有会话
      const sessions = await this.getChatSessions()
      
      // 将新会话添加到开头
      const updatedSessions = [newSession, ...sessions]
      
      // 限制会话数量
      if (updatedSessions.length > this.MAX_SESSIONS) {
        updatedSessions.splice(this.MAX_SESSIONS)
      }
      
      // 保存会话列表
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: updatedSessions
      })
      
      // 设置当前会话
      await chrome.storage.local.set({
        [this.CURRENT_SESSION_KEY]: newSession
      })

      console.log('创建新会话:', newSession.id)
      return newSession
    } catch (error) {
      console.error('创建新会话失败:', error)
      throw error
    }
  }

  // 更新会话
  async updateSession(sessionId: string, updates: Partial<Pick<ChatSession, 'title' | 'messages'>>): Promise<boolean> {
    try {
      const sessions = await this.getChatSessions()
      const sessionIndex = sessions.findIndex(s => s.id === sessionId)
      
      if (sessionIndex === -1) {
        console.error('会话不存在:', sessionId)
        return false
      }

      // 更新会话
      sessions[sessionIndex] = {
        ...sessions[sessionIndex],
        ...updates,
        updatedAt: Date.now()
      }

      // 限制消息数量
      if (updates.messages && updates.messages.length > this.MAX_MESSAGES_PER_SESSION) {
        sessions[sessionIndex].messages = updates.messages.slice(-this.MAX_MESSAGES_PER_SESSION)
      }

      // 保存更新后的会话
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: sessions
      })

      // 如果是当前活跃会话，也更新当前会话
      const currentSession = await this.getCurrentSession()
      if (currentSession && currentSession.id === sessionId) {
        await chrome.storage.local.set({
          [this.CURRENT_SESSION_KEY]: sessions[sessionIndex]
        })
      }

      return true
    } catch (error) {
      console.error('更新会话失败:', error)
      return false
    }
  }

  // 添加消息到会话
  async addMessage(sessionId: string, message: ChatMessage): Promise<boolean> {
    try {
      console.log('添加消息到会话:', sessionId, message)
      const sessions = await this.getChatSessions()
      const sessionIndex = sessions.findIndex(s => s.id === sessionId)
      
      if (sessionIndex === -1) {
        console.error('会话不存在:', sessionId)
        return false
      }

      // 添加消息
      sessions[sessionIndex].messages.push(message)
      sessions[sessionIndex].updatedAt = Date.now()
      console.log('消息已添加到会话，当前消息数量:', sessions[sessionIndex].messages.length)

      // 限制消息数量
      if (sessions[sessionIndex].messages.length > this.MAX_MESSAGES_PER_SESSION) {
        sessions[sessionIndex].messages = sessions[sessionIndex].messages.slice(-this.MAX_MESSAGES_PER_SESSION)
      }

      // 自动更新会话标题（基于第一条用户消息）
      if (sessions[sessionIndex].title === '新对话' && message.type === 'user' && message.content.trim()) {
        sessions[sessionIndex].title = message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '')
      }

      // 保存更新后的会话
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: sessions
      })

      // 如果是当前活跃会话，也更新当前会话
      const currentSession = await this.getCurrentSession()
      if (currentSession && currentSession.id === sessionId) {
        await chrome.storage.local.set({
          [this.CURRENT_SESSION_KEY]: sessions[sessionIndex]
        })
      }

      return true
    } catch (error) {
      console.error('添加消息失败:', error)
      return false
    }
  }

  // 切换当前会话
  async switchToSession(sessionId: string): Promise<ChatSession | null> {
    try {
      const sessions = await this.getChatSessions()
      const session = sessions.find(s => s.id === sessionId)
      
      if (!session) {
        console.error('会话不存在:', sessionId)
        return null
      }

      // 设置当前会话
      await chrome.storage.local.set({
        [this.CURRENT_SESSION_KEY]: session
      })

      console.log('切换到会话:', sessionId)
      return session
    } catch (error) {
      console.error('切换会话失败:', error)
      return null
    }
  }

  // 删除会话中的消息
  async deleteMessage(sessionId: string, messageId: string): Promise<boolean> {
    try {
      const sessions = await this.getChatSessions()
      const sessionIndex = sessions.findIndex(s => s.id === sessionId)
      
      if (sessionIndex === -1) {
        console.error('会话不存在:', sessionId)
        return false
      }

      // 从会话中删除消息
      const session = sessions[sessionIndex]
      const updatedMessages = session.messages.filter(msg => msg.id !== messageId)
      
      // 更新会话
      sessions[sessionIndex] = {
        ...session,
        messages: updatedMessages,
        updatedAt: Date.now()
      }

      // 保存更新后的会话
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: sessions
      })

      // 如果删除的是当前会话的消息，也要更新当前会话
      const currentSession = await this.getCurrentSession()
      if (currentSession && currentSession.id === sessionId) {
        const updatedCurrentSession = {
          ...currentSession,
          messages: updatedMessages,
          updatedAt: Date.now()
        }
        await chrome.storage.local.set({
          [this.CURRENT_SESSION_KEY]: updatedCurrentSession
        })
      }

      console.log('删除消息:', messageId, '从会话:', sessionId)
      return true
    } catch (error) {
      console.error('删除消息失败:', error)
      return false
    }
  }

  // 删除会话
  async deleteSession(sessionId: string): Promise<boolean> {
    try {
      const sessions = await this.getChatSessions()
      const updatedSessions = sessions.filter(s => s.id !== sessionId)
      
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: updatedSessions
      })

      // 如果删除的是当前会话，清空当前会话
      const currentSession = await this.getCurrentSession()
      if (currentSession && currentSession.id === sessionId) {
        await chrome.storage.local.remove([this.CURRENT_SESSION_KEY])
      }

      console.log('删除会话:', sessionId)
      return true
    } catch (error) {
      console.error('删除会话失败:', error)
      return false
    }
  }

  // 清空所有会话
  async clearAllSessions(): Promise<boolean> {
    try {
      await chrome.storage.local.remove([this.STORAGE_KEY, this.CURRENT_SESSION_KEY])
      console.log('清空所有会话')
      return true
    } catch (error) {
      console.error('清空会话失败:', error)
      return false
    }
  }

  // 搜索会话
  async searchSessions(query: string): Promise<ChatSession[]> {
    try {
      const sessions = await this.getChatSessions()
      const lowercaseQuery = query.toLowerCase()
      
      return sessions.filter(session => 
        session.title.toLowerCase().includes(lowercaseQuery) ||
        session.messages.some(msg => 
          msg.content.toLowerCase().includes(lowercaseQuery)
        )
      )
    } catch (error) {
      console.error('搜索会话失败:', error)
      return []
    }
  }

  // 获取会话统计信息
  async getSessionStats(): Promise<{ totalSessions: number; totalMessages: number }> {
    try {
      const sessions = await this.getChatSessions()
      const totalMessages = sessions.reduce((sum, session) => sum + session.messages.length, 0)
      
      return {
        totalSessions: sessions.length,
        totalMessages
      }
    } catch (error) {
      console.error('获取会话统计失败:', error)
      return {
        totalSessions: 0,
        totalMessages: 0
      }
    }
  }

  // 导出会话数据
  async exportSession(sessionId: string): Promise<string | null> {
    try {
      const sessions = await this.getChatSessions()
      const session = sessions.find(s => s.id === sessionId)
      
      if (!session) {
        return null
      }

      return JSON.stringify(session, null, 2)
    } catch (error) {
      console.error('导出会话失败:', error)
      return null
    }
  }

  // 导入会话数据
  async importSession(sessionData: string): Promise<boolean> {
    try {
      const session: ChatSession = JSON.parse(sessionData)
      
      // 验证数据格式
      if (!session.id || !session.title || !Array.isArray(session.messages)) {
        throw new Error('无效的会话数据格式')
      }

      // 生成新的ID避免冲突
      session.id = Date.now().toString() + Math.random().toString(36).substr(2, 9)
      session.createdAt = Date.now()
      session.updatedAt = Date.now()

      const sessions = await this.getChatSessions()
      const updatedSessions = [session, ...sessions]
      
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: updatedSessions
      })

      console.log('导入会话成功:', session.id)
      return true
    } catch (error) {
      console.error('导入会话失败:', error)
      return false
    }
  }

  // 格式化时间
  formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    if (diff < 60000) { // 1分钟内
      return '刚刚'
    } else if (diff < 3600000) { // 1小时内
      return `${Math.floor(diff / 60000)}分钟前`
    } else if (diff < 86400000) { // 1天内
      return `${Math.floor(diff / 3600000)}小时前`
    } else if (diff < 604800000) { // 1周内
      return `${Math.floor(diff / 86400000)}天前`
    } else {
      return date.toLocaleDateString()
    }
  }
}

export const chatHistoryService = new ChatHistoryService()
