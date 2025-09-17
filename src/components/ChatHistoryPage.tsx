import React, { useState, useEffect } from 'react'
import { chatHistoryService } from '../services/chatHistoryService'
import type { ChatSession } from '../services/chatHistoryService'
import { useToast } from './ui/use-toast'
import { Toaster } from './ui/toaster'
import { useConfirm } from './ui/use-confirm'
import { ConfirmDialog } from './ui/confirm-dialog'
import { 
  XIcon, 
  TrashIcon, 
  PlusIcon, 
  SearchIcon,
  ClockIcon,
  MessageSquareIcon
} from './icons'

interface ChatHistoryPageProps {
  onBack: () => void
  onSelectSession: (sessionId: string) => void
}

const ChatHistoryPage: React.FC<ChatHistoryPageProps> = ({ onBack, onSelectSession }) => {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [filteredSessions, setFilteredSessions] = useState<ChatSession[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()
  const confirm = useConfirm()

  // 加载聊天会话
  const loadSessions = async () => {
    try {
      setIsLoading(true)
      const sessionList = await chatHistoryService.getChatSessions()
      setSessions(sessionList)
      setFilteredSessions(sessionList)
    } catch (error) {
      console.error('加载聊天会话失败:', error)
      toast({
        title: "加载失败",
        description: "无法加载聊天历史",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadSessions()
  }, [])

  // 搜索和过滤
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredSessions(sessions)
      return
    }

    const query = searchQuery.toLowerCase()
    const filtered = sessions.filter(session => 
      session.title.toLowerCase().includes(query) ||
      session.messages.some(msg => 
        msg.content.toLowerCase().includes(query)
      )
    )
    setFilteredSessions(filtered)
  }, [sessions, searchQuery])

  // 创建新会话
  const handleCreateNewSession = async () => {
    try {
      const newSession = await chatHistoryService.createNewSession()
      setSessions(prev => [newSession, ...prev])
      setFilteredSessions(prev => [newSession, ...prev])
      
      // 切换到新会话
      onSelectSession(newSession.id)
      
      toast({
        title: "创建成功",
        description: "新对话已创建",
        variant: "success"
      })
    } catch (error) {
      console.error('创建新会话失败:', error)
      toast({
        title: "创建失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  // 删除会话
  const handleDeleteSession = async (sessionId: string) => {
    const confirmed = await confirm.confirm({
      title: '删除对话',
      description: '确定要删除这个对话吗？此操作无法撤销。',
      confirmText: '删除',
      cancelText: '取消',
      variant: 'destructive'
    })

    if (confirmed) {
      try {
        const success = await chatHistoryService.deleteSession(sessionId)
        if (success) {
          setSessions(prev => prev.filter(s => s.id !== sessionId))
          setFilteredSessions(prev => prev.filter(s => s.id !== sessionId))
          toast({
            title: "删除成功",
            description: "对话已删除",
            variant: "success"
          })
        }
      } catch (error) {
        console.error('删除会话失败:', error)
        toast({
          title: "删除失败",
          description: "请重试",
          variant: "destructive"
        })
      }
    }
  }

  // 清空所有会话
  const handleClearAllSessions = async () => {
    const confirmed = await confirm.confirm({
      title: '清空所有对话',
      description: '确定要删除所有对话吗？此操作无法撤销。',
      confirmText: '清空',
      cancelText: '取消',
      variant: 'destructive'
    })

    if (confirmed) {
      try {
        const success = await chatHistoryService.clearAllSessions()
        if (success) {
          setSessions([])
          setFilteredSessions([])
          toast({
            title: "清空成功",
            description: "所有对话已删除",
            variant: "success"
          })
        }
      } catch (error) {
        console.error('清空会话失败:', error)
        toast({
          title: "清空失败",
          description: "请重试",
          variant: "destructive"
        })
      }
    }
  }

  // 格式化时间
  const formatTime = (timestamp: number): string => {
    return chatHistoryService.formatTimestamp(timestamp)
  }

  // 获取会话预览文本
  const getSessionPreview = (session: ChatSession): string => {
    const lastMessage = session.messages[session.messages.length - 1]
    if (!lastMessage) return '暂无消息'
    
    if (lastMessage.imageUrl) {
      return lastMessage.type === 'user' ? '发送了一张图片' : '生成了图片'
    }
    
    return lastMessage.content.slice(0, 50) + (lastMessage.content.length > 50 ? '...' : '')
  }

  return (
    <div className="h-full flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold">聊天历史</h2>
        </div>
        <button
          onClick={handleCreateNewSession}
          className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          title="新建对话"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </div>

      {/* 搜索栏 */}
      <div className="p-4 border-b border-border/50">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="搜索对话..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>

      {/* 会话列表 */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">加载中...</p>
            </div>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
              <MessageSquareIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              {sessions.length === 0 ? '还没有对话记录' : '没有找到匹配的对话'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {sessions.length === 0 
                ? '开始你的第一个对话吧' 
                : '尝试调整搜索条件'
              }
            </p>
            {sessions.length === 0 && (
              <button
                onClick={handleCreateNewSession}
                className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                开始新对话
              </button>
            )}
          </div>
        ) : (
          <div className="p-4 space-y-2">
            {sessions.length > 0 && (
              <div className="flex justify-between items-center mb-4">
                <div className="text-sm text-muted-foreground">
                  显示 {filteredSessions.length} / {sessions.length} 个对话
                </div>
                <button
                  onClick={handleClearAllSessions}
                  className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                >
                  清空所有
                </button>
              </div>
            )}
            
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className="group relative bg-card rounded-lg border border-border hover:shadow-md transition-all cursor-pointer"
                onClick={() => onSelectSession(session.id)}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-sm truncate flex-1 pr-2">
                      {session.title}
                    </h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteSession(session.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="删除对话"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                    {getSessionPreview(session)}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <ClockIcon className="w-3 h-3" />
                      <span>{formatTime(session.updatedAt)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageSquareIcon className="w-3 h-3" />
                      <span>{session.messages.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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

export default ChatHistoryPage
