import React from 'react'
import MessageItem from './MessageItem'
import type { ChatMessage } from '../hooks/useChatMessages'

interface MessageListProps {
  messages: ChatMessage[]
  isLoading: boolean
  hoveredImageId: string | null
  savedImageIds: Set<string>
  savedImages: Array<{ id: string; isFavorite?: boolean }>
  onImageHover: (messageId: string | null) => void
  onViewImage: (imageUrl: string) => void
  onDownloadImage: (imageUrl: string) => void
  onCopyImage: (imageUrl: string) => void
  onCopyText?: (text: string) => void
  onSaveImage: (imageUrl: string, messageId: string) => void
  onToggleFavorite: (imageId: string) => void
  onDeleteMessage: (messageId: string) => void
  messagesEndRef: React.RefObject<HTMLDivElement>
}

const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
  hoveredImageId,
  savedImageIds,
  savedImages,
  onImageHover,
  onViewImage,
  onDownloadImage,
  onCopyImage,
  onCopyText,
  onSaveImage,
  onToggleFavorite,
  onDeleteMessage,
  messagesEndRef
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">加载聊天历史...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6">
      {messages.map((message) => {
        const isHovered = hoveredImageId === message.id
        const isSaved = message.savedImageId ? savedImageIds.has(message.savedImageId) : false
        const savedImage = message.savedImageId ? savedImages.find(img => img.id === message.savedImageId) : null
        const isFavorite = savedImage?.isFavorite || false

        return (
          <MessageItem
            key={message.id}
            message={message}
            isHovered={isHovered}
            isSaved={isSaved}
            isFavorite={isFavorite}
            onMouseEnter={() => onImageHover(message.id)}
            onMouseLeave={() => onImageHover(null)}
            onViewImage={onViewImage}
            onDownloadImage={onDownloadImage}
            onCopyImage={onCopyImage}
            onCopyText={onCopyText}
            onSaveImage={onSaveImage}
            onToggleFavorite={onToggleFavorite}
            onDeleteMessage={onDeleteMessage}
          />
        )
      })}
      <div ref={messagesEndRef} />
    </div>
  )
}

export default MessageList
