import React, { useState, useEffect } from 'react'
import { CommandLineIcon, KeyboardIcon } from '../icons'
import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import { Card, CardContent } from '../ui/card'

interface Shortcut {
  id: string
  name: string
  description: string
  key: string
  enabled: boolean
  category: string
}

const ShortcutsSettings: React.FC = () => {
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([])
  const [editingShortcut, setEditingShortcut] = useState<string | null>(null)
  const [recordingKey, setRecordingKey] = useState(false)

  const defaultShortcuts: Shortcut[] = [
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
    },
    {
      id: 'copy-image',
      name: '复制图片',
      description: '复制图片到剪贴板',
      key: 'Ctrl+C',
      enabled: true,
      category: '图片操作'
    },
    {
      id: 'undo',
      name: '撤销',
      description: '撤销上一步操作',
      key: 'Ctrl+Z',
      enabled: true,
      category: '编辑操作'
    },
    {
      id: 'redo',
      name: '重做',
      description: '重做上一步操作',
      key: 'Ctrl+Y',
      enabled: true,
      category: '编辑操作'
    },
    {
      id: 'zoom-in',
      name: '放大',
      description: '放大图片视图',
      key: 'Ctrl+=',
      enabled: true,
      category: '视图操作'
    },
    {
      id: 'zoom-out',
      name: '缩小',
      description: '缩小图片视图',
      key: 'Ctrl+-',
      enabled: true,
      category: '视图操作'
    },
    {
      id: 'reset-zoom',
      name: '重置缩放',
      description: '重置图片缩放比例',
      key: 'Ctrl+0',
      enabled: true,
      category: '视图操作'
    }
  ]

  useEffect(() => {
    const loadShortcuts = async () => {
      try {
        // 从设置服务加载快捷键配置
        setShortcuts(defaultShortcuts)
      } catch (error) {
        console.error('加载快捷键设置失败:', error)
        setShortcuts(defaultShortcuts)
      }
    }
    
    loadShortcuts()
  }, [])

  const handleToggleShortcut = async (id: string) => {
    const updatedShortcuts = shortcuts.map(shortcut =>
      shortcut.id === id ? { ...shortcut, enabled: !shortcut.enabled } : shortcut
    )
    setShortcuts(updatedShortcuts)
    
    try {
      // 保存到设置服务
      console.log('快捷键设置已更新')
    } catch (error) {
      console.error('保存快捷键设置失败:', error)
    }
  }

  const handleEditShortcut = (id: string) => {
    setEditingShortcut(id)
    setRecordingKey(true)
  }

  const handleKeyRecord = (event: React.KeyboardEvent) => {
    if (!recordingKey || !editingShortcut) return
    
    event.preventDefault()
    
    const key = event.key
    const modifiers = []
    
    if (event.ctrlKey) modifiers.push('Ctrl')
    if (event.altKey) modifiers.push('Alt')
    if (event.shiftKey) modifiers.push('Shift')
    if (event.metaKey) modifiers.push('Cmd')
    
    let keyString = ''
    if (modifiers.length > 0) {
      keyString = modifiers.join('+') + '+' + key
    } else {
      keyString = key
    }
    
    const updatedShortcuts = shortcuts.map(shortcut =>
      shortcut.id === editingShortcut ? { ...shortcut, key: keyString } : shortcut
    )
    setShortcuts(updatedShortcuts)
    setEditingShortcut(null)
    setRecordingKey(false)
  }

  const handleResetShortcuts = () => {
    setShortcuts(defaultShortcuts)
  }

  const categories = [...new Set(shortcuts.map(s => s.category))]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">快捷键配置</h3>
        <Button
          onClick={handleResetShortcuts}
          variant="secondary"
          size="sm"
        >
          重置为默认
        </Button>
      </div>

      {recordingKey && (
        <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
          <div className="flex items-center space-x-2">
            <KeyboardIcon className="w-5 h-5 text-primary" />
            <span className="text-primary font-medium">正在录制快捷键...</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            请按下您想要设置的快捷键组合
          </p>
        </div>
      )}

      <div className="space-y-6">
        {categories.map(category => (
          <div key={category}>
            <h4 className="text-md font-medium text-foreground mb-3">{category}</h4>
            <div className="space-y-2">
              {shortcuts
                .filter(shortcut => shortcut.category === category)
                .map(shortcut => (
                  <Card key={shortcut.id}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-foreground text-sm">
                            {shortcut.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {shortcut.description}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Button
                            onClick={() => handleEditShortcut(shortcut.id)}
                            variant="outline"
                            size="sm"
                            className={`text-xs ${
                              editingShortcut === shortcut.id
                                ? 'border-primary text-primary bg-primary/10'
                                : ''
                            }`}
                          >
                            {shortcut.key}
                          </Button>
                          <Checkbox
                            checked={shortcut.enabled}
                            onCheckedChange={() => handleToggleShortcut(shortcut.id)}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-border">
        <div className="text-sm text-muted-foreground">
          <p className="mb-2">快捷键说明：</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>快捷键仅在 PixelX 激活时生效</li>
            <li>某些快捷键可能与浏览器默认快捷键冲突</li>
            <li>禁用快捷键不会影响菜单和按钮的正常使用</li>
            <li>修改快捷键后需要刷新页面才能生效</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ShortcutsSettings