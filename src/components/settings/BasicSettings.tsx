import React, { useState, useEffect } from 'react'
import { settingsService } from '../../services/settingsService'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { RadioGroup, RadioGroupItem } from '../ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Checkbox } from '../ui/checkbox'

const BasicSettings: React.FC = () => {
  const [launchMode, setLaunchMode] = useState<'modal' | 'sidebar'>('sidebar')
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system')
  const [autoSave, setAutoSave] = useState(true)
  const [showNotifications, setShowNotifications] = useState(true)
  const [language, setLanguage] = useState('zh-CN')

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const basicSettings = settingsService.getBasicSettings()
        setLaunchMode(basicSettings.launchMode)
        setTheme(basicSettings.theme)
        setLanguage(basicSettings.language)
        setAutoSave(basicSettings.autoSave)
        setShowNotifications(basicSettings.showNotifications)
      } catch (error) {
        console.error('加载基础设置失败:', error)
      }
    }
    
    loadSettings()
  }, [])

  const handleSave = async () => {
    try {
      await settingsService.updateMultipleSettings({
        launchMode,
        theme,
        language,
        autoSave,
        showNotifications
      })
      console.log('基础设置已保存')
    } catch (error) {
      console.error('保存基础设置失败:', error)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">启动模式</h3>
        <RadioGroup value={launchMode} onValueChange={(value) => setLaunchMode(value as 'modal' | 'sidebar')}>
          <div className="flex items-center space-x-3">
            <RadioGroupItem value="modal" id="modal" />
            <Label htmlFor="modal" className="flex-1 cursor-pointer">
              <div>
                <div className="font-medium text-foreground">模态框模式</div>
                <div className="text-sm text-muted-foreground">适合快速、轻量的修改</div>
              </div>
            </Label>
          </div>
          <div className="flex items-center space-x-3">
            <RadioGroupItem value="sidebar" id="sidebar" />
            <Label htmlFor="sidebar" className="flex-1 cursor-pointer">
              <div>
                <div className="font-medium text-foreground">侧边栏模式</div>
                <div className="text-sm text-muted-foreground">适合连续、沉浸式编辑</div>
              </div>
            </Label>
          </div>
        </RadioGroup>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">外观设置</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="theme" className="block text-sm font-medium text-foreground mb-2">
              主题
            </Label>
            <Select value={theme} onValueChange={(value) => setTheme(value as 'light' | 'dark' | 'system')}>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">浅色模式</SelectItem>
                <SelectItem value="dark">深色模式</SelectItem>
                <SelectItem value="system">跟随系统</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="language" className="block text-sm font-medium text-foreground mb-2">
              语言
            </Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="zh-CN">简体中文</SelectItem>
                <SelectItem value="en-US">English</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">功能设置</h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="autoSave"
              checked={autoSave}
              onCheckedChange={(checked) => setAutoSave(checked as boolean)}
            />
            <Label htmlFor="autoSave" className="flex-1 cursor-pointer">
              <div>
                <div className="font-medium text-foreground">自动保存</div>
                <div className="text-sm text-muted-foreground">自动保存编辑进度和设置</div>
              </div>
            </Label>
          </div>
          
          <div className="flex items-center space-x-3">
            <Checkbox
              id="showNotifications"
              checked={showNotifications}
              onCheckedChange={(checked) => setShowNotifications(checked as boolean)}
            />
            <Label htmlFor="showNotifications" className="flex-1 cursor-pointer">
              <div>
                <div className="font-medium text-foreground">显示通知</div>
                <div className="text-sm text-muted-foreground">处理完成时显示桌面通知</div>
              </div>
            </Label>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-border">
        <Button onClick={handleSave}>
          保存设置
        </Button>
      </div>
    </div>
  )
}

export default BasicSettings
