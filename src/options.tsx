import React, { useState } from 'react'
import { ThemeProvider } from './contexts/ThemeContext'
import SettingsMenu, { type SettingsTab } from './components/settings/SettingsMenu'
import BasicSettings from './components/settings/BasicSettings'
import ImageGenerationSettings from './components/settings/ImageGenerationSettings'
import ImageRecognitionSettings from './components/settings/ImageRecognitionSettings'
import ImageHostingSettings from './components/settings/ImageHostingSettings'
import PromptsSettings from './components/settings/PromptsSettings'
import ShortcutsSettings from './components/settings/ShortcutsSettings'
import './style.css'
import './main.css'

const OptionsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('basic')

  const renderSettingsContent = () => {
    switch (activeTab) {
      case 'basic':
        return <BasicSettings />
      case 'image-generation':
        return <ImageGenerationSettings />
      case 'image-recognition':
        return <ImageRecognitionSettings />
      case 'image-hosting':
        return <ImageHostingSettings />
      case 'prompts':
        return <PromptsSettings />
      case 'shortcuts':
        return <ShortcutsSettings />
      default:
        return <BasicSettings />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* 左侧菜单 */}
        <SettingsMenu 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
        />
        
        {/* 右侧内容区域 */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-8">
            {/* 页面头部 */}
            <div className="mb-8">
              <div className="flex items-center space-x-4 mb-2">
                <div className="w-12 h-12 bg-gradient-primary rounded-2xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">PX</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">PixelX 设置</h1>
                  <p className="text-muted-foreground">配置您的 AI 图像编辑器</p>
                </div>
              </div>
            </div>

            {/* 设置内容 */}
            <div className="max-w-4xl">
              {renderSettingsContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Options() {
  return (
    <ThemeProvider>
      <OptionsPage />
    </ThemeProvider>
  )
}

export default Options
