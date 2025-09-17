import React from 'react'
import { 
  CogIcon, 
  PhotoIcon, 
  EyeIcon, 
  CloudUploadIcon, 
  ChatBubbleLeftRightIcon, 
  CommandLineIcon 
} from '../icons'

export type SettingsTab = 'basic' | 'image-generation' | 'image-recognition' | 'image-hosting' | 'prompts' | 'shortcuts'

interface SettingsMenuProps {
  activeTab: SettingsTab
  onTabChange: (tab: SettingsTab) => void
}

const menuItems = [
  {
    id: 'basic' as SettingsTab,
    label: '基础设置',
    icon: CogIcon,
    description: '启动模式、主题等基础配置'
  },
  {
    id: 'image-generation' as SettingsTab,
    label: '图片生成',
    icon: PhotoIcon,
    description: 'AI 模型 API 配置'
  },
  {
    id: 'image-recognition' as SettingsTab,
    label: '图片识别',
    icon: EyeIcon,
    description: '图像识别服务配置'
  },
  {
    id: 'image-hosting' as SettingsTab,
    label: '图床',
    icon: CloudUploadIcon,
    description: '图片存储服务配置'
  },
  {
    id: 'prompts' as SettingsTab,
    label: '提示词',
    icon: ChatBubbleLeftRightIcon,
    description: '预设提示词管理'
  },
  {
    id: 'shortcuts' as SettingsTab,
    label: '快捷键',
    icon: CommandLineIcon,
    description: '键盘快捷键配置'
  }
]

const SettingsMenu: React.FC<SettingsMenuProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="w-64 bg-card border-r border-border">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-foreground mb-2">设置</h2>
        <p className="text-sm text-muted-foreground">配置您的 PixelX 体验</p>
      </div>
      
      <nav className="px-3 pb-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all duration-200 ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{item.label}</div>
                    <div className={`text-xs ${
                      isActive ? 'text-primary-foreground/70' : 'text-muted-foreground'
                    }`}>
                      {item.description}
                    </div>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

export default SettingsMenu
