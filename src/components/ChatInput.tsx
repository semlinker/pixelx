import React, { useState } from 'react'
import { BookmarkIcon, PaperAirplaneIcon, CloudUploadIcon } from './icons'

interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  onUpload: () => void
  disabled: boolean
  presets: string[]
}

const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSend,
  onUpload,
  disabled,
  presets
}) => {
  const [showPresets, setShowPresets] = useState(false)

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  const handlePresetClick = (preset: string) => {
    onChange(preset)
    setShowPresets(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement
    target.style.height = 'auto'
    target.style.height = Math.min(target.scrollHeight, 128) + 'px'
  }

  return (
    <div className="p-4 glass-effect border-t border-border/50">
      <div className="max-w-4xl mx-auto">
        <div className="flex space-x-3">
          <div className="flex-1 relative">
            <textarea
              value={value}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              onInput={handleInput}
              placeholder="用自然语言描述你的编辑要求..."
              className="w-full px-4 py-3 pr-16 rounded-2xl border border-border bg-card text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 min-h-[52px] max-h-32"
              rows={1}
              disabled={disabled}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex space-x-1">
              <div className="relative group">
                <button
                  className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/50"
                  title="预设提示词"
                  onClick={() => setShowPresets(!showPresets)}
                >
                  <BookmarkIcon className="w-4 h-4" />
                </button>
                {showPresets && (
                  <div className="absolute bottom-full right-0 mb-2 w-56 tech-card opacity-100 visible transition-all duration-200 z-10">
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
                )}
              </div>
              <button
                onClick={onUpload}
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/50"
                title="上传图片"
                disabled={disabled}
              >
                <CloudUploadIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          <button
            onClick={onSend}
            disabled={!value.trim() || disabled}
            className="tech-button px-4 py-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none self-end"
          >
            {disabled ? (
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
  )
}

export default ChatInput
