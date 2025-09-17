import React, { useState, useEffect } from 'react'
import { PencilIcon, TrashIcon, PlusIcon } from '../icons'
import { settingsService } from '../../services/settingsService'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Card, CardContent } from '../ui/card'

interface PresetPrompt {
  id: string
  name: string
  content: string
  category: string
  tags: string[]
}

const PromptsSettings: React.FC = () => {
  const [presetPrompts, setPresetPrompts] = useState<PresetPrompt[]>([])
  const [isAddingPrompt, setIsAddingPrompt] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<string | null>(null)
  const [newPrompt, setNewPrompt] = useState({
    name: '',
    content: '',
    category: '通用',
    tags: [] as string[]
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [newTag, setNewTag] = useState('')

  const categories = ['全部', '通用', '风格转换', '图像增强', '创意生成', '技术处理']

  useEffect(() => {
    const loadPrompts = async () => {
      try {
        const settings = await settingsService.loadSettings()
        setPresetPrompts(settings.presetPrompts || [])
      } catch (error) {
        console.error('加载提示词失败:', error)
      }
    }
    
    loadPrompts()
  }, [])

  const handleAddPrompt = async () => {
    if (newPrompt.name.trim() && newPrompt.content.trim()) {
      const prompt: PresetPrompt = {
        id: Date.now().toString(),
        name: newPrompt.name,
        content: newPrompt.content,
        category: newPrompt.category,
        tags: newPrompt.tags
      }
      
      const updatedPrompts = [...presetPrompts, prompt]
      setPresetPrompts(updatedPrompts)
      
      try {
        await settingsService.updateSetting('presetPrompts', updatedPrompts)
        setNewPrompt({ name: '', content: '', category: '通用', tags: [] })
        setIsAddingPrompt(false)
      } catch (error) {
        console.error('保存提示词失败:', error)
      }
    }
  }

  const handleEditPrompt = (id: string) => {
    const prompt = presetPrompts.find(p => p.id === id)
    if (prompt) {
      setNewPrompt({
        name: prompt.name,
        content: prompt.content,
        category: prompt.category,
        tags: prompt.tags
      })
      setEditingPrompt(id)
      setIsAddingPrompt(true)
    }
  }

  const handleUpdatePrompt = async () => {
    if (editingPrompt && newPrompt.name.trim() && newPrompt.content.trim()) {
      const updatedPrompts = presetPrompts.map(p => 
        p.id === editingPrompt 
          ? { ...p, ...newPrompt }
          : p
      )
      setPresetPrompts(updatedPrompts)
      
      try {
        await settingsService.updateSetting('presetPrompts', updatedPrompts)
        setNewPrompt({ name: '', content: '', category: '通用', tags: [] })
        setIsAddingPrompt(false)
        setEditingPrompt(null)
      } catch (error) {
        console.error('更新提示词失败:', error)
      }
    }
  }

  const handleDeletePrompt = async (id: string) => {
    const updatedPrompts = presetPrompts.filter(p => p.id !== id)
    setPresetPrompts(updatedPrompts)
    
    try {
      await settingsService.updateSetting('presetPrompts', updatedPrompts)
    } catch (error) {
      console.error('删除提示词失败:', error)
    }
  }

  const handleAddTag = () => {
    if (newTag.trim() && !newPrompt.tags.includes(newTag.trim())) {
      setNewPrompt(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }))
      setNewTag('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setNewPrompt(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }

  const filteredPrompts = presetPrompts.filter(prompt => {
    const matchesSearch = prompt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prompt.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === '全部' || prompt.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleCancel = () => {
    setNewPrompt({ name: '', content: '', category: '通用', tags: [] })
    setIsAddingPrompt(false)
    setEditingPrompt(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">提示词管理</h3>
        <Button
          onClick={() => setIsAddingPrompt(true)}
          size="sm"
          className="flex items-center space-x-2"
        >
          <PlusIcon className="w-4 h-4" />
          <span>新增提示词</span>
        </Button>
      </div>

      {/* 搜索和筛选 */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜索提示词..."
            className="w-full"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 新增/编辑表单 */}
      {isAddingPrompt && (
        <div className="p-4 bg-muted/30 rounded-lg">
          <h4 className="text-sm font-medium text-foreground mb-4">
            {editingPrompt ? '编辑提示词' : '新增提示词'}
          </h4>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="promptName" className="block text-sm font-medium text-foreground mb-2">
                  提示词名称
                </Label>
                <Input
                  id="promptName"
                  type="text"
                  value={newPrompt.name}
                  onChange={(e) => setNewPrompt(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="输入提示词名称"
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="promptCategory" className="block text-sm font-medium text-foreground mb-2">
                  分类
                </Label>
                <Select
                  value={newPrompt.category}
                  onValueChange={(value) => setNewPrompt(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.filter(c => c !== '全部').map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="promptContent" className="block text-sm font-medium text-foreground mb-2">
                提示词内容
              </Label>
              <Textarea
                id="promptContent"
                value={newPrompt.content}
                onChange={(e) => setNewPrompt(prev => ({ ...prev, content: e.target.value }))}
                placeholder="输入提示词内容..."
                rows={4}
                className="w-full resize-none"
              />
            </div>
            
            <div>
              <Label htmlFor="tags" className="block text-sm font-medium text-foreground mb-2">
                标签
              </Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {newPrompt.tags.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex space-x-2">
                <Input
                  id="tags"
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="添加标签..."
                  className="flex-1"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                />
                <Button
                  onClick={handleAddTag}
                  variant="secondary"
                  size="sm"
                >
                  添加
                </Button>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <Button
                onClick={editingPrompt ? handleUpdatePrompt : handleAddPrompt}
                size="sm"
              >
                {editingPrompt ? '更新' : '保存'}
              </Button>
              <Button
                onClick={handleCancel}
                variant="secondary"
                size="sm"
              >
                取消
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 提示词列表 */}
      <div className="space-y-3">
        {filteredPrompts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm || selectedCategory !== '全部' ? '没有找到匹配的提示词' : '暂无提示词'}
          </div>
        ) : (
          filteredPrompts.map((prompt) => (
            <Card key={prompt.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-foreground truncate">
                        {prompt.name}
                      </span>
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                        {prompt.category}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground truncate mb-2">
                      {prompt.content}
                    </div>
                    {prompt.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {prompt.tags.map(tag => (
                          <span
                            key={tag}
                            className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 ml-3">
                    <Button
                      onClick={() => handleEditPrompt(prompt.id)}
                      variant="ghost"
                      size="sm"
                      className="p-2 text-muted-foreground hover:text-foreground"
                      title="编辑"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleDeletePrompt(prompt.id)}
                      variant="ghost"
                      size="sm"
                      className="p-2 text-muted-foreground hover:text-destructive"
                      title="删除"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

export default PromptsSettings
