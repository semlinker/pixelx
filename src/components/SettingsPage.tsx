import React, { useState, useEffect } from 'react'
import { ArrowRightIcon, PencilIcon, TrashIcon } from './icons'
import { aiService } from '../services/aiService'

interface SettingsPageProps {
  onBack: () => void
}

interface PresetPrompt {
  id: string
  name: string
  content: string
}

const SettingsPage: React.FC<SettingsPageProps> = ({ onBack }) => {
  const [launchMode, setLaunchMode] = useState<'modal' | 'sidebar'>('sidebar')
  const [aiApiEndpoint, setAiApiEndpoint] = useState('')
  const [aiApiKey, setAiApiKey] = useState('')
  const [aiRequestBody, setAiRequestBody] = useState('')
  const [imageApiEndpoint, setImageApiEndpoint] = useState('')
  const [imageApiToken, setImageApiToken] = useState('')
  const [presetPrompts, setPresetPrompts] = useState<PresetPrompt[]>([
    { id: '1', name: '水彩风格', content: '将图片转换为水彩画风格，保持原有的构图和色彩层次' },
    { id: '2', name: '电影感光效', content: '添加电影级别的光影效果，增强对比度和氛围感' },
    { id: '3', name: '背景虚化', content: '将背景进行高斯模糊处理，突出主体' }
  ])
  const [isAddingPrompt, setIsAddingPrompt] = useState(false)
  const [newPromptName, setNewPromptName] = useState('')
  const [newPromptContent, setNewPromptContent] = useState('')

  // 加载保存的设置
  useEffect(() => {
    const savedAiEndpoint = localStorage.getItem('aiApiEndpoint') || ''
    const savedAiKey = localStorage.getItem('aiApiKey') || ''
    const savedImageEndpoint = localStorage.getItem('imageApiEndpoint') || ''
    const savedImageToken = localStorage.getItem('imageApiToken') || ''
    const savedPrompts = localStorage.getItem('presetPrompts')
    
    setAiApiEndpoint(savedAiEndpoint)
    setAiApiKey(savedAiKey)
    setImageApiEndpoint(savedImageEndpoint)
    setImageApiToken(savedImageToken)
    
    if (savedPrompts) {
      try {
        setPresetPrompts(JSON.parse(savedPrompts))
      } catch (error) {
        console.error('加载预设提示词失败:', error)
      }
    }
  }, [])

  // 保存设置
  const saveSettings = () => {
    localStorage.setItem('aiApiEndpoint', aiApiEndpoint)
    localStorage.setItem('aiApiKey', aiApiKey)
    localStorage.setItem('imageApiEndpoint', imageApiEndpoint)
    localStorage.setItem('imageApiToken', imageApiToken)
    localStorage.setItem('presetPrompts', JSON.stringify(presetPrompts))
    
    // 更新 AI 服务配置
    aiService.updateConfig(aiApiEndpoint, aiApiKey)
    
    alert('设置已保存')
  }

  const handleAddPrompt = () => {
    if (newPromptName.trim() && newPromptContent.trim()) {
      const newPrompt: PresetPrompt = {
        id: Date.now().toString(),
        name: newPromptName,
        content: newPromptContent
      }
      setPresetPrompts(prev => [...prev, newPrompt])
      setNewPromptName('')
      setNewPromptContent('')
      setIsAddingPrompt(false)
    }
  }

  const handleEditPrompt = (id: string) => {
    console.log('编辑提示词:', id)
  }

  const handleDeletePrompt = (id: string) => {
    setPresetPrompts(prev => prev.filter(prompt => prompt.id !== id))
  }

  return (
    <div className="h-full flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowRightIcon className="w-5 h-5 text-gray-600 rotate-180" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">设置</h1>
        </div>
        <button
          onClick={saveSettings}
          className="btn-primary text-sm"
        >
          保存设置
        </button>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* 启动模式配置 */}
        <div className="card p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">启动模式</h2>
          <div className="space-y-3">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="launchMode"
                value="modal"
                checked={launchMode === 'modal'}
                onChange={(e) => setLaunchMode(e.target.value as 'modal' | 'sidebar')}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <div className="font-medium text-gray-900">模态框模式</div>
                <div className="text-sm text-gray-500">适合快速、轻量的修改</div>
              </div>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="launchMode"
                value="sidebar"
                checked={launchMode === 'sidebar'}
                onChange={(e) => setLaunchMode(e.target.value as 'modal' | 'sidebar')}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <div className="font-medium text-gray-900">侧边栏模式</div>
                <div className="text-sm text-gray-500">适合连续、沉浸式编辑</div>
              </div>
            </label>
          </div>
        </div>

        {/* API 配置 */}
        <div className="card p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">API 配置</h2>
          <div className="space-y-6">
            {/* AI 模型 API */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">AI 模型 API</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Endpoint
                  </label>
                  <input
                    type="text"
                    value={aiApiEndpoint}
                    onChange={(e) => setAiApiEndpoint(e.target.value)}
                    placeholder="https://api.example.com/v1/generate"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Key
                  </label>
                  <input
                    type="password"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder="输入您的 API Key"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    请求体模板
                  </label>
                  <textarea
                    value={aiRequestBody}
                    onChange={(e) => setAiRequestBody(e.target.value)}
                    placeholder="输入请求体模板..."
                    rows={4}
                    className="input-field resize-none"
                  />
                </div>
              </div>
            </div>

            {/* 图床 API */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">图床 API</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Endpoint
                  </label>
                  <input
                    type="text"
                    value={imageApiEndpoint}
                    onChange={(e) => setImageApiEndpoint(e.target.value)}
                    placeholder="https://api.example.com/v1/upload"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    认证 Token
                  </label>
                  <input
                    type="password"
                    value={imageApiToken}
                    onChange={(e) => setImageApiToken(e.target.value)}
                    placeholder="输入您的认证 Token"
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 预设提示词库 */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">我的提示词库</h2>
            <button
              onClick={() => setIsAddingPrompt(true)}
              className="btn-primary text-sm"
            >
              + 新增提示词
            </button>
          </div>

          {/* 新增提示词表单 */}
          {isAddingPrompt && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="space-y-3">
                <input
                  type="text"
                  value={newPromptName}
                  onChange={(e) => setNewPromptName(e.target.value)}
                  placeholder="提示词名称"
                  className="input-field"
                />
                <textarea
                  value={newPromptContent}
                  onChange={(e) => setNewPromptContent(e.target.value)}
                  placeholder="提示词内容"
                  rows={3}
                  className="input-field resize-none"
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleAddPrompt}
                    className="btn-primary text-sm"
                  >
                    保存
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingPrompt(false)
                      setNewPromptName('')
                      setNewPromptContent('')
                    }}
                    className="btn-secondary text-sm"
                  >
                    取消
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 提示词列表 */}
          <div className="space-y-3">
            {presetPrompts.map((prompt) => (
              <div
                key={prompt.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {prompt.name}
                  </div>
                  <div className="text-sm text-gray-500 truncate">
                    {prompt.content}
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-3">
                  <button
                    onClick={() => handleEditPrompt(prompt.id)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="编辑"
                  >
                    <PencilIcon />
                  </button>
                  <button
                    onClick={() => handleDeletePrompt(prompt.id)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="删除"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
