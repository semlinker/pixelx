import React, { useState } from 'react'
import { LoadingSpinner } from './icons'

interface ImagePreviewProps {
  isProcessing: boolean
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ isProcessing }) => {
  const [currentImage, setCurrentImage] = useState<string | null>(null)

  return (
    <div className="space-y-4">
      {/* 图片容器 */}
      <div className="relative gradient-border overflow-hidden aspect-video flex items-center justify-center group">
        {isProcessing ? (
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <LoadingSpinner className="w-12 h-12 text-primary" />
              <div className="absolute inset-0 bg-gradient-accent rounded-full blur-xl opacity-30 animate-pulse" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">AI 正在处理图片...</p>
              <p className="text-xs text-muted-foreground mt-1">请稍候，这可能需要几秒钟</p>
            </div>
          </div>
        ) : currentImage ? (
          <div className="relative w-full h-full group">
            <img
              src={currentImage}
              alt="编辑中的图片"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="bg-background/80 backdrop-blur-sm rounded-lg px-3 py-1 text-xs font-medium text-foreground">
                点击查看大图
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4 text-muted-foreground">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-muted to-muted/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-accent rounded-full flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">上传图片开始编辑</p>
              <p className="text-xs mt-1">支持 JPG、PNG、WebP 格式</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ImagePreview
