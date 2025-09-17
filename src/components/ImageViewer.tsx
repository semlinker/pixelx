import React from 'react'
import { XIcon } from './icons'

interface ImageViewerProps {
  isOpen: boolean
  imageUrl: string
  onClose: () => void
}

const ImageViewer: React.FC<ImageViewerProps> = ({ isOpen, imageUrl, onClose }) => {
  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50" 
      onClick={onClose}
    >
      <div className="relative max-w-4xl max-h-[90vh] p-4">
        <img
          src={imageUrl}
          alt="大图预览"
          className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
        >
          <XIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  )
}

export default ImageViewer
