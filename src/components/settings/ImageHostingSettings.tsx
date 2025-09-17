import React, { useState, useEffect } from 'react'
import { settingsService } from '../../services/settingsService'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Checkbox } from '../ui/checkbox'
import { Slider } from '../ui/slider'
import { Card, CardContent } from '../ui/card'

const ImageHostingSettings: React.FC = () => {
  const [imageApiEndpoint, setImageApiEndpoint] = useState('')
  const [imageApiToken, setImageApiToken] = useState('')
  const [hostingProvider, setHostingProvider] = useState('')
  const [maxFileSize, setMaxFileSize] = useState(10)
  const [allowedFormats, setAllowedFormats] = useState(['jpg', 'png', 'webp'])
  const [enableCompression, setEnableCompression] = useState(true)
  const [compressionQuality, setCompressionQuality] = useState(85)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await settingsService.loadSettings()
        setImageApiEndpoint(settings.imageApiEndpoint)
        setImageApiToken(settings.imageApiToken)
      } catch (error) {
        console.error('加载图床设置失败:', error)
      }
    }
    
    loadSettings()
  }, [])

  const handleSave = async () => {
    try {
      await settingsService.updateSetting('imageApiEndpoint', imageApiEndpoint)
      await settingsService.updateSetting('imageApiToken', imageApiToken)
      console.log('图床设置已保存')
    } catch (error) {
      console.error('保存图床设置失败:', error)
    }
  }

  const handleTestUpload = async () => {
    // 测试图床上传
    console.log('测试图床上传...')
  }

  const formatOptions = [
    { value: 'jpg', label: 'JPEG' },
    { value: 'png', label: 'PNG' },
    { value: 'webp', label: 'WebP' },
    { value: 'gif', label: 'GIF' },
    { value: 'bmp', label: 'BMP' }
  ]

  const handleFormatChange = (format: string, checked: boolean) => {
    if (checked) {
      setAllowedFormats(prev => [...prev, format])
    } else {
      setAllowedFormats(prev => prev.filter(f => f !== format))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">图床服务配置</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="hostingProvider" className="block text-sm font-medium text-foreground mb-2">
              服务提供商
            </Label>
            <Select value={hostingProvider} onValueChange={setHostingProvider}>
              <SelectTrigger className="w-full max-w-md">
                <SelectValue placeholder="选择图床服务" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="imgur">Imgur</SelectItem>
                <SelectItem value="cloudinary">Cloudinary</SelectItem>
                <SelectItem value="aws-s3">AWS S3</SelectItem>
                <SelectItem value="aliyun-oss">阿里云 OSS</SelectItem>
                <SelectItem value="tencent-cos">腾讯云 COS</SelectItem>
                <SelectItem value="custom">自定义 API</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="apiEndpoint" className="block text-sm font-medium text-foreground mb-2">
              API Endpoint
            </Label>
            <Input
              id="apiEndpoint"
              type="text"
              value={imageApiEndpoint}
              onChange={(e) => setImageApiEndpoint(e.target.value)}
              placeholder="https://api.example.com/v1/upload"
              className="w-full"
            />
          </div>
          
          <div>
            <Label htmlFor="apiToken" className="block text-sm font-medium text-foreground mb-2">
              认证 Token
            </Label>
            <div className="flex space-x-2">
              <Input
                id="apiToken"
                type="password"
                value={imageApiToken}
                onChange={(e) => setImageApiToken(e.target.value)}
                placeholder="输入您的认证 Token"
                className="flex-1"
              />
              <Button
                onClick={handleTestUpload}
                variant="secondary"
                className="whitespace-nowrap"
              >
                测试上传
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">上传限制</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="maxFileSize" className="block text-sm font-medium text-foreground mb-2">
              最大文件大小 (MB)
            </Label>
            <Input
              id="maxFileSize"
              type="number"
              value={maxFileSize}
              onChange={(e) => setMaxFileSize(Number(e.target.value))}
              min="1"
              max="100"
              className="w-full max-w-xs"
            />
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-foreground mb-2">
              允许的图片格式
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {formatOptions.map((format) => (
                <div key={format.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`format-${format.value}`}
                    checked={allowedFormats.includes(format.value)}
                    onCheckedChange={(checked) => handleFormatChange(format.value, checked as boolean)}
                  />
                  <Label htmlFor={`format-${format.value}`} className="text-sm cursor-pointer">
                    {format.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">图片处理</h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="enableCompression"
              checked={enableCompression}
              onCheckedChange={(checked) => setEnableCompression(checked as boolean)}
            />
            <Label htmlFor="enableCompression" className="flex-1 cursor-pointer">
              <div>
                <div className="font-medium text-foreground">启用压缩</div>
                <div className="text-sm text-muted-foreground">上传前自动压缩图片以减小文件大小</div>
              </div>
            </Label>
          </div>
          
          {enableCompression && (
            <div>
              <Label htmlFor="compressionQuality" className="block text-sm font-medium text-foreground mb-2">
                压缩质量
              </Label>
              <div className="flex items-center space-x-3">
                <Slider
                  id="compressionQuality"
                  min={10}
                  max={100}
                  value={[compressionQuality]}
                  onValueChange={(value) => setCompressionQuality(value[0])}
                  className="flex-1"
                />
                <span className="text-sm text-muted-foreground w-12">
                  {compressionQuality}%
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                较低的质量会减小文件大小，但可能影响图片清晰度
              </p>
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">存储设置</h3>
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <h4 className="text-sm font-medium text-foreground mb-2">存储统计</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">已使用空间:</span>
                  <span className="ml-2 font-medium">0 MB</span>
                </div>
                <div>
                  <span className="text-muted-foreground">总容量:</span>
                  <span className="ml-2 font-medium">无限制</span>
                </div>
                <div>
                  <span className="text-muted-foreground">图片数量:</span>
                  <span className="ml-2 font-medium">0</span>
                </div>
                <div>
                  <span className="text-muted-foreground">最后上传:</span>
                  <span className="ml-2 font-medium">从未</span>
                </div>
              </div>
            </CardContent>
          </Card>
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

export default ImageHostingSettings
