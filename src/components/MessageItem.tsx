import React from 'react'
import { EyeIcon, DownloadIcon, ClipboardCopyIcon, SaveIcon, TrashIcon, HeartIcon } from './icons'
import { useConfirm } from './ui/use-confirm'
import { ConfirmDialog } from './ui/confirm-dialog'
import type { ChatMessage } from '../hooks/useChatMessages'

interface MessageItemProps {
  message: ChatMessage
  isHovered: boolean
  isSaved: boolean
  isFavorite?: boolean
  onMouseEnter: () => void
  onMouseLeave: () => void
  onViewImage: (imageUrl: string) => void
  onDownloadImage: (imageUrl: string) => void
  onCopyImage: (imageUrl: string) => void
  onCopyText?: (text: string) => void
  onSaveImage: (imageUrl: string, messageId: string) => void
  onToggleFavorite: (imageId: string) => void
  onDeleteMessage: (messageId: string) => void
}

const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isHovered,
  isSaved,
  isFavorite = false,
  onMouseEnter,
  onMouseLeave,
  onViewImage,
  onDownloadImage,
  onCopyImage,
  onCopyText,
  onSaveImage,
  onToggleFavorite,
  onDeleteMessage
}) => {
  const confirm = useConfirm()

  const handleDeleteMessage = async () => {
    const confirmed = await confirm.confirm({
      title: '删除消息',
      description: '确定要删除这条消息吗？此操作无法撤销。',
      confirmText: '删除',
      cancelText: '取消',
      variant: 'destructive'
    })
    
    if (confirmed) {
      onDeleteMessage(message.id)
    }
  }

  return (
    <div className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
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
                  : 'bg-blue-500 text-white'
              } ${
                message.imageUrl && !message.content.trim() 
                  ? 'p-0 overflow-hidden' 
                  : 'px-4 py-3'
              }`}
            >
              {message.content.trim() && (
                <div 
                  className="relative group"
                  onMouseEnter={onMouseEnter}
                  onMouseLeave={onMouseLeave}
                >
                  <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{message.content}</p>
                  {/* 文本消息的操作按钮 - 右上角显示 */}
                  {isHovered && (
                    <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all duration-200">
                      <div className="bg-white/20 backdrop-blur-sm rounded-full px-2 py-1.5 flex items-center space-x-1 shadow-lg border border-white/30">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onCopyText?.(message.content)
                          }}
                          className="p-1.5 text-gray-700 hover:text-blue-600 hover:bg-blue-100/50 rounded-full transition-all duration-200 hover:scale-110"
                          title="复制文本"
                        >
                          <ClipboardCopyIcon className="w-3.5 h-3.5" />
                        </button>
                        <div className="w-px h-4 bg-gray-400/60"></div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteMessage()
                          }}
                          className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-red-100/50 rounded-full transition-all duration-200 hover:scale-110"
                          title="删除消息"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {message.imageUrl && (
                <div className={message.content.trim() ? 'mt-3' : ''}>
                  <div 
                    className="relative group"
                    onMouseEnter={onMouseEnter}
                    onMouseLeave={onMouseLeave}
                  >
                    <img
                      src={message.imageUrl}
                      alt="AI 生成结果"
                      className="w-full max-w-md max-h-80 h-auto object-cover rounded-xl cursor-pointer hover:scale-[1.01] transition-transform duration-200 shadow-lg"
                      onClick={() => onViewImage(message.imageUrl!)}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-xl transition-colors duration-200 flex items-center justify-center">
                      {/* 悬停时显示的操作按钮 - 统一布局 */}
                      {isHovered && (
                        <div className="opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 transition-all duration-200 bg-white/20 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center space-x-2 shadow-lg border border-white/30">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onViewImage(message.imageUrl!)
                            }}
                            className="p-1.5 text-gray-700 hover:text-blue-600 hover:bg-blue-100/50 rounded-md transition-all duration-200 hover:scale-105"
                            title="查看大图"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onDownloadImage(message.imageUrl!)
                            }}
                            className="p-1.5 text-gray-700 hover:text-green-600 hover:bg-green-100/50 rounded-md transition-all duration-200 hover:scale-105"
                            title="下载图片"
                          >
                            <DownloadIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onCopyImage(message.imageUrl!)
                            }}
                            className="p-1.5 text-gray-700 hover:text-purple-600 hover:bg-purple-100/50 rounded-md transition-all duration-200 hover:scale-105"
                            title="复制图片"
                          >
                            <ClipboardCopyIcon className="w-4 h-4" />
                          </button>
                          {isSaved ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                if (message.savedImageId) {
                                  onToggleFavorite(message.savedImageId)
                                }
                              }}
                              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-red-100/50 rounded-md transition-all duration-200 hover:scale-105"
                              title={isFavorite ? "取消收藏" : "添加收藏"}
                            >
                              <HeartIcon 
                                className="w-4 h-4" 
                                filled={isFavorite}
                              />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onSaveImage(message.imageUrl!, message.id)
                              }}
                              className="p-1.5 text-gray-700 hover:text-orange-600 hover:bg-orange-100/50 rounded-md transition-all duration-200 hover:scale-105"
                              title="保存到本地存储"
                            >
                              <SaveIcon className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteMessage()
                            }}
                            className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-red-100/50 rounded-md transition-all duration-200 hover:scale-105"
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

export default MessageItem
