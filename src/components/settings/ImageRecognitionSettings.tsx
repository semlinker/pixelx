import React, { useState, useEffect } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Checkbox } from '../ui/checkbox'
import { Slider } from '../ui/slider'

const ImageRecognitionSettings: React.FC = () => {
  const [recognitionApiEndpoint, setRecognitionApiEndpoint] = useState('')
  const [recognitionApiKey, setRecognitionApiKey] = useState('')
  const [recognitionModel, setRecognitionModel] = useState('')
  const [confidence, setConfidence] = useState(0.8)
  const [maxResults, setMaxResults] = useState(10)
  const [enableAutoRecognition, setEnableAutoRecognition] = useState(false)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        // 从设置服务加载配置
        console.log('加载图片识别设置')
      } catch (error) {
        console.error('加载图片识别设置失败:', error)
      }
    }
    
    loadSettings()
  }, [])

  const handleSave = async () => {
    try {
      // 保存设置
      console.log('图片识别设置已保存')
    } catch (error) {
      console.error('保存图片识别设置失败:', error)
    }
  }

  const handleTestRecognition = async () => {
    // 测试识别服务
    console.log('测试图片识别服务...')
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">识别服务配置</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="recognitionEndpoint" className="block text-sm font-medium text-foreground mb-2">
              API Endpoint
            </Label>
            <Input
              id="recognitionEndpoint"
              type="text"
              value={recognitionApiEndpoint}
              onChange={(e) => setRecognitionApiEndpoint(e.target.value)}
              placeholder="https://api.example.com/v1/analyze"
              className="w-full"
            />
          </div>
          
          <div>
            <Label htmlFor="recognitionApiKey" className="block text-sm font-medium text-foreground mb-2">
              API Key
            </Label>
            <div className="flex space-x-2">
              <Input
                id="recognitionApiKey"
                type="password"
                value={recognitionApiKey}
                onChange={(e) => setRecognitionApiKey(e.target.value)}
                placeholder="输入您的 API Key"
                className="flex-1"
              />
              <Button
                onClick={handleTestRecognition}
                variant="secondary"
                className="whitespace-nowrap"
              >
                测试连接
              </Button>
            </div>
          </div>
          
          <div>
            <Label htmlFor="recognitionModel" className="block text-sm font-medium text-foreground mb-2">
              识别模型
            </Label>
            <Select value={recognitionModel} onValueChange={setRecognitionModel}>
              <SelectTrigger className="w-full max-w-md">
                <SelectValue placeholder="选择识别模型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4-vision">GPT-4 Vision</SelectItem>
                <SelectItem value="claude-3-vision">Claude 3 Vision</SelectItem>
                <SelectItem value="google-vision">Google Vision API</SelectItem>
                <SelectItem value="azure-vision">Azure Computer Vision</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">识别参数</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="confidence" className="block text-sm font-medium text-foreground mb-2">
              置信度阈值
            </Label>
            <div className="flex items-center space-x-3">
              <Slider
                id="confidence"
                min={0}
                max={1}
                step={0.1}
                value={[confidence]}
                onValueChange={(value) => setConfidence(value[0])}
                className="flex-1"
              />
              <span className="text-sm text-muted-foreground w-12">
                {Math.round(confidence * 100)}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              只返回置信度高于此值的识别结果
            </p>
          </div>
          
          <div>
            <Label htmlFor="maxResults" className="block text-sm font-medium text-foreground mb-2">
              最大结果数
            </Label>
            <Input
              id="maxResults"
              type="number"
              value={maxResults}
              onChange={(e) => setMaxResults(Number(e.target.value))}
              min="1"
              max="50"
              className="w-full max-w-xs"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">功能开关</h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="enableAutoRecognition"
              checked={enableAutoRecognition}
              onCheckedChange={(checked) => setEnableAutoRecognition(checked as boolean)}
            />
            <Label htmlFor="enableAutoRecognition" className="flex-1 cursor-pointer">
              <div>
                <div className="font-medium text-foreground">自动识别</div>
                <div className="text-sm text-muted-foreground">上传图片时自动进行内容识别</div>
              </div>
            </Label>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">识别类型</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground">对象检测</h4>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Checkbox id="detect-people" defaultChecked />
                <Label htmlFor="detect-people" className="text-sm cursor-pointer">人物</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="detect-animals" defaultChecked />
                <Label htmlFor="detect-animals" className="text-sm cursor-pointer">动物</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="detect-vehicles" defaultChecked />
                <Label htmlFor="detect-vehicles" className="text-sm cursor-pointer">车辆</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="detect-buildings" defaultChecked />
                <Label htmlFor="detect-buildings" className="text-sm cursor-pointer">建筑</Label>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground">文本识别</h4>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Checkbox id="detect-text" defaultChecked />
                <Label htmlFor="detect-text" className="text-sm cursor-pointer">文字内容</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="detect-numbers" defaultChecked />
                <Label htmlFor="detect-numbers" className="text-sm cursor-pointer">数字</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="detect-symbols" defaultChecked />
                <Label htmlFor="detect-symbols" className="text-sm cursor-pointer">符号</Label>
              </div>
            </div>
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

export default ImageRecognitionSettings
