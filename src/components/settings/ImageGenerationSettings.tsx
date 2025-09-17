import React, { useState, useEffect } from 'react'
import { settingsService } from '../../services/settingsService'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'

const ImageGenerationSettings: React.FC = () => {
  const [aiApiEndpoint, setAiApiEndpoint] = useState('')
  const [aiApiKey, setAiApiKey] = useState('')
  const [aiRequestBody, setAiRequestBody] = useState('')
  const [model, setModel] = useState('')
  const [maxTokens, setMaxTokens] = useState(1000)
  const [temperature, setTemperature] = useState(0.7)
  const [timeoutValue, setTimeoutValue] = useState(30)

  const requestBodyTemplate = `{
  "model": "gpt-4-vision-preview",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "{{prompt}}"
        },
        {
          "type": "image_url",
          "image_url": {
            "url": "{{imageUrl}}"
          }
        }
      ]
    }
  ],
  "max_tokens": {{maxTokens}},
  "temperature": {{temperature}}
}`

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const aiSettings = settingsService.getAISettings()
        setAiApiEndpoint(aiSettings.aiApiEndpoint)
        setAiApiKey(aiSettings.aiApiKey)
        setAiRequestBody(aiSettings.aiRequestBody)
        setModel(aiSettings.aiModel)
        setMaxTokens(aiSettings.aiMaxTokens)
        setTemperature(aiSettings.aiTemperature)
        setTimeoutValue(aiSettings.aiTimeout)
      } catch (error) {
        console.error('加载图片生成设置失败:', error)
      }
    }
    
    loadSettings()
  }, [])

  const handleSave = async () => {
    setSaveStatus('saving')
    
    try {
      await settingsService.updateMultipleSettings({
        aiApiEndpoint,
        aiApiKey,
        aiRequestBody,
        aiModel: model,
        aiMaxTokens: maxTokens,
        aiTemperature: temperature,
        aiTimeout: timeoutValue
      })
      
      setSaveStatus('saved')
      window.setTimeout(() => setSaveStatus('idle'), 2000)
    } catch (error) {
      console.error('保存图片生成设置失败:', error)
      setSaveStatus('error')
      window.setTimeout(() => setSaveStatus('idle'), 2000)
    }
  }

  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [testResult, setTestResult] = useState<'idle' | 'success' | 'error'>('idle')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  const handleTestConnection = async () => {
    if (!aiApiEndpoint || !aiApiKey) {
      setTestResult('error')
      return
    }

    setIsTestingConnection(true)
    setTestResult('idle')

    try {
      // 模拟 API 测试请求
      const response = await fetch(aiApiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${aiApiKey}`
        },
        body: JSON.stringify({
          model: model || 'gpt-4-vision-preview',
          messages: [{ role: 'user', content: 'test' }],
          max_tokens: 10
        })
      })

      if (response.ok) {
        setTestResult('success')
      } else {
        setTestResult('error')
      }
    } catch (error) {
      console.error('API 测试失败:', error)
      setTestResult('error')
    } finally {
      setIsTestingConnection(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">API 配置</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="apiEndpoint" className="block text-sm font-medium text-foreground mb-2">
              API Endpoint
            </Label>
            <Input
              id="apiEndpoint"
              type="text"
              value={aiApiEndpoint}
              onChange={(e) => setAiApiEndpoint(e.target.value)}
              placeholder="https://api.example.com/v1/generate"
              className="w-full"
            />
          </div>
          
          <div>
            <Label htmlFor="apiKey" className="block text-sm font-medium text-foreground mb-2">
              API Key
            </Label>
            <div className="flex space-x-2">
              <Input
                id="apiKey"
                type="password"
                value={aiApiKey}
                onChange={(e) => setAiApiKey(e.target.value)}
                placeholder="输入您的 API Key"
                className="flex-1"
              />
              <Button
                onClick={handleTestConnection}
                disabled={isTestingConnection || !aiApiEndpoint || !aiApiKey}
                variant="secondary"
                className={`whitespace-nowrap ${
                  testResult === 'success' ? 'bg-green-600 hover:bg-green-700' :
                  testResult === 'error' ? 'bg-red-600 hover:bg-red-700' :
                  ''
                }`}
              >
                {isTestingConnection ? '测试中...' : 
                 testResult === 'success' ? '连接成功' :
                 testResult === 'error' ? '连接失败' : '测试连接'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">模型配置</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="model" className="block text-sm font-medium text-foreground mb-2">
              模型名称
            </Label>
            <Input
              id="model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="gpt-4-vision-preview"
              className="w-full max-w-md"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="maxTokens" className="block text-sm font-medium text-foreground mb-2">
                最大 Token 数
              </Label>
              <Input
                id="maxTokens"
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(Number(e.target.value))}
                min="1"
                max="4000"
                className="w-full"
              />
            </div>
            
            <div>
              <Label htmlFor="temperature" className="block text-sm font-medium text-foreground mb-2">
                温度 (Temperature)
              </Label>
              <Input
                id="temperature"
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                min="0"
                max="2"
                step="0.1"
                className="w-full"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="timeout" className="block text-sm font-medium text-foreground mb-2">
              超时时间 (秒)
            </Label>
            <Input
              id="timeout"
              type="number"
              value={timeoutValue}
              onChange={(e) => setTimeoutValue(Number(e.target.value))}
              min="5"
              max="300"
              className="w-full max-w-xs"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">请求体模板</h3>
        <div>
          <Label htmlFor="requestBody" className="block text-sm font-medium text-foreground mb-2">
            自定义请求体模板
          </Label>
          <Textarea
            id="requestBody"
            value={aiRequestBody}
            onChange={(e) => setAiRequestBody(e.target.value)}
            placeholder={requestBodyTemplate}
            rows={12}
            className="w-full resize-none font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground mt-2">
            使用 {'{{prompt}}'}、{'{{imageUrl}}'}、{'{{maxTokens}}'}、{'{{temperature}}'} 作为占位符
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-border">
        <Button
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
          className={`${
            saveStatus === 'saved' ? 'bg-green-600 hover:bg-green-700' :
            saveStatus === 'error' ? 'bg-red-600 hover:bg-red-700' :
            ''
          }`}
        >
          {saveStatus === 'saving' ? '保存中...' :
           saveStatus === 'saved' ? '已保存' :
           saveStatus === 'error' ? '保存失败' : '保存设置'}
        </Button>
      </div>
    </div>
  )
}

export default ImageGenerationSettings
