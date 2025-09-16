// AI 服务接口
export interface AIImageRequest {
  prompt: string
  imageUrl?: string
  style?: string
}

export interface AIImageResponse {
  success: boolean
  imageUrl?: string
  error?: string
}

class AIService {
  private apiEndpoint: string
  private apiKey: string

  constructor() {
    // 从设置中获取 API 配置
    this.apiEndpoint = localStorage.getItem('aiApiEndpoint') || ''
    this.apiKey = localStorage.getItem('aiApiKey') || ''
  }

  async generateImage(request: AIImageRequest): Promise<AIImageResponse> {
    try {
      if (!this.apiEndpoint || !this.apiKey) {
        return {
          success: false,
          error: '请先在设置中配置 AI API'
        }
      }

      // 这里集成实际的 AI API 调用
      // 示例使用 OpenAI DALL-E 或其他图片生成 API
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          prompt: request.prompt,
          image: request.imageUrl,
          style: request.style,
          size: '1024x1024',
          quality: 'hd'
        })
      })

      if (!response.ok) {
        throw new Error(`API 请求失败: ${response.status}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        imageUrl: data.imageUrl || data.data?.[0]?.url
      }
    } catch (error) {
      console.error('AI 图片生成失败:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      }
    }
  }

  async editImage(request: AIImageRequest): Promise<AIImageResponse> {
    try {
      if (!this.apiEndpoint || !this.apiKey) {
        return {
          success: false,
          error: '请先在设置中配置 AI API'
        }
      }

      // 图片编辑 API 调用
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          prompt: request.prompt,
          image: request.imageUrl,
          operation: 'edit',
          style: request.style
        })
      })

      if (!response.ok) {
        throw new Error(`API 请求失败: ${response.status}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        imageUrl: data.imageUrl || data.data?.[0]?.url
      }
    } catch (error) {
      console.error('AI 图片编辑失败:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      }
    }
  }

  updateConfig(endpoint: string, apiKey: string) {
    this.apiEndpoint = endpoint
    this.apiKey = apiKey
    localStorage.setItem('aiApiEndpoint', endpoint)
    localStorage.setItem('aiApiKey', apiKey)
  }
}

export const aiService = new AIService()
