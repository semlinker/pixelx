import { aiService } from './aiService'

export interface Settings {
  // 基础设置
  launchMode: 'modal' | 'sidebar'
  theme: 'light' | 'dark' | 'system'
  language: string
  autoSave: boolean
  showNotifications: boolean
  
  // AI 图片生成设置
  aiApiEndpoint: string
  aiApiKey: string
  aiRequestBody: string
  aiModel: string
  aiMaxTokens: number
  aiTemperature: number
  aiTimeout: number
  
  // 图片识别设置
  recognitionApiEndpoint: string
  recognitionApiKey: string
  recognitionModel: string
  recognitionConfidence: number
  recognitionMaxResults: number
  enableAutoRecognition: boolean
  
  // 图床设置
  imageApiEndpoint: string
  imageApiToken: string
  hostingProvider: string
  maxFileSize: number
  allowedFormats: string[]
  enableCompression: boolean
  compressionQuality: number
  
  // 提示词设置
  presetPrompts: Array<{
    id: string
    name: string
    content: string
    category: string
    tags: string[]
  }>
  
  // 快捷键设置
  shortcuts: Array<{
    id: string
    name: string
    description: string
    key: string
    enabled: boolean
    category: string
  }>
}

const defaultSettings: Settings = {
  // 基础设置
  launchMode: 'sidebar',
  theme: 'system',
  language: 'zh-CN',
  autoSave: true,
  showNotifications: true,
  
  // AI 图片生成设置
  aiApiEndpoint: '',
  aiApiKey: '',
  aiRequestBody: '',
  aiModel: 'gpt-4-vision-preview',
  aiMaxTokens: 1000,
  aiTemperature: 0.7,
  aiTimeout: 30,
  
  // 图片识别设置
  recognitionApiEndpoint: '',
  recognitionApiKey: '',
  recognitionModel: '',
  recognitionConfidence: 0.8,
  recognitionMaxResults: 10,
  enableAutoRecognition: false,
  
  // 图床设置
  imageApiEndpoint: '',
  imageApiToken: '',
  hostingProvider: '',
  maxFileSize: 10,
  allowedFormats: ['jpg', 'png', 'webp'],
  enableCompression: true,
  compressionQuality: 85,
  
  // 提示词设置
  presetPrompts: [
    { 
      id: '1', 
      name: '水彩风格', 
      content: '将图片转换为水彩画风格，保持原有的构图和色彩层次',
      category: '风格转换',
      tags: ['艺术', '水彩']
    },
    { 
      id: '2', 
      name: '电影感光效', 
      content: '添加电影级别的光影效果，增强对比度和氛围感',
      category: '图像增强',
      tags: ['电影', '光效']
    },
    { 
      id: '3', 
      name: '背景虚化', 
      content: '将背景进行高斯模糊处理，突出主体',
      category: '技术处理',
      tags: ['背景', '虚化']
    }
  ],
  
  // 快捷键设置
  shortcuts: [
    {
      id: 'open-sidebar',
      name: '打开侧边栏',
      description: '快速打开 PixelX 侧边栏',
      key: 'Ctrl+Shift+P',
      enabled: true,
      category: '基础操作'
    },
    {
      id: 'open-options',
      name: '打开设置',
      description: '快速打开设置页面',
      key: 'Ctrl+,',
      enabled: true,
      category: '基础操作'
    },
    {
      id: 'upload-image',
      name: '上传图片',
      description: '快速上传图片到编辑器',
      key: 'Ctrl+U',
      enabled: true,
      category: '图片操作'
    },
    {
      id: 'save-image',
      name: '保存图片',
      description: '保存当前编辑的图片',
      key: 'Ctrl+S',
      enabled: true,
      category: '图片操作'
    }
  ]
}

class SettingsService {
  private settings: Settings = { ...defaultSettings }

  constructor() {
    this.loadSettings()
  }

  // 加载设置
  async loadSettings(): Promise<Settings> {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        // 使用 Chrome storage API
        const result = await chrome.storage.sync.get(Object.keys(defaultSettings))
        this.settings = { ...defaultSettings, ...result }
      } else {
        // 降级到 localStorage
        const savedSettings = localStorage.getItem('pixelx-settings')
        if (savedSettings) {
          this.settings = { ...defaultSettings, ...JSON.parse(savedSettings) }
        }
      }
      
      // 更新 AI 服务配置
      aiService.updateConfig(this.settings.aiApiEndpoint, this.settings.aiApiKey)
      
      return this.settings
    } catch (error) {
      console.error('加载设置失败:', error)
      return this.settings
    }
  }

  // 保存设置
  async saveSettings(settings: Partial<Settings>): Promise<void> {
    try {
      this.settings = { ...this.settings, ...settings }
      
      if (typeof chrome !== 'undefined' && chrome.storage) {
        // 使用 Chrome storage API
        await chrome.storage.sync.set(this.settings)
      } else {
        // 降级到 localStorage
        localStorage.setItem('pixelx-settings', JSON.stringify(this.settings))
      }
      
      // 更新 AI 服务配置
      aiService.updateConfig(this.settings.aiApiEndpoint, this.settings.aiApiKey)
    } catch (error) {
      console.error('保存设置失败:', error)
      throw error
    }
  }

  // 获取当前设置
  getSettings(): Settings {
    return { ...this.settings }
  }

  // 获取特定设置项
  getSetting<K extends keyof Settings>(key: K): Settings[K] {
    return this.settings[key]
  }

  // 更新特定设置项
  async updateSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
    await this.saveSettings({ [key]: value } as Partial<Settings>)
  }

  // 重置设置为默认值
  async resetSettings(): Promise<void> {
    await this.saveSettings(defaultSettings)
  }

  // 监听设置变化
  onSettingsChange(callback: (settings: Settings) => void): () => void {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
        const hasRelevantChanges = Object.keys(changes).some(key => key in defaultSettings)
        if (hasRelevantChanges) {
          this.loadSettings().then(callback)
        }
      }
      
      chrome.storage.onChanged.addListener(listener)
      
      return () => {
        chrome.storage.onChanged.removeListener(listener)
      }
    }
    
    // 降级处理：定期检查 localStorage
    const interval = setInterval(async () => {
      const currentSettings = await this.loadSettings()
      callback(currentSettings)
    }, 1000)
    
    return () => clearInterval(interval)
  }

  // 便捷方法：获取基础设置
  getBasicSettings() {
    return {
      launchMode: this.settings.launchMode,
      theme: this.settings.theme,
      language: this.settings.language,
      autoSave: this.settings.autoSave,
      showNotifications: this.settings.showNotifications
    }
  }

  // 便捷方法：获取 AI 生成设置
  getAISettings() {
    return {
      aiApiEndpoint: this.settings.aiApiEndpoint,
      aiApiKey: this.settings.aiApiKey,
      aiRequestBody: this.settings.aiRequestBody,
      aiModel: this.settings.aiModel,
      aiMaxTokens: this.settings.aiMaxTokens,
      aiTemperature: this.settings.aiTemperature,
      aiTimeout: this.settings.aiTimeout
    }
  }

  // 便捷方法：获取图床设置
  getImageHostingSettings() {
    return {
      imageApiEndpoint: this.settings.imageApiEndpoint,
      imageApiToken: this.settings.imageApiToken,
      hostingProvider: this.settings.hostingProvider,
      maxFileSize: this.settings.maxFileSize,
      allowedFormats: this.settings.allowedFormats,
      enableCompression: this.settings.enableCompression,
      compressionQuality: this.settings.compressionQuality
    }
  }

  // 便捷方法：获取提示词设置
  getPromptsSettings() {
    return {
      presetPrompts: this.settings.presetPrompts
    }
  }

  // 便捷方法：获取快捷键设置
  getShortcutsSettings() {
    return {
      shortcuts: this.settings.shortcuts
    }
  }

  // 便捷方法：批量更新设置
  async updateMultipleSettings(updates: Partial<Settings>): Promise<void> {
    await this.saveSettings(updates)
  }
}

export const settingsService = new SettingsService()
