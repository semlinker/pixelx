import { useState } from 'react'
import { aiService } from '../services/aiService'
import { useToast } from '../components/ui/use-toast'

export const useAIService = () => {
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const processImage = async (prompt: string, imageUrl?: string) => {
    if (!prompt.trim()) {
      throw new Error('提示词不能为空')
    }

    setIsProcessing(true)

    try {
      const result = await aiService.editImage({
        prompt: prompt,
        imageUrl: imageUrl
      })

      if (result.success && result.imageUrl) {
        return {
          success: true,
          imageUrl: result.imageUrl,
          content: '已为您生成编辑后的图片'
        }
      } else {
        return {
          success: false,
          error: result.error || '处理失败，请重试'
        }
      }
    } catch (error) {
      console.error('AI服务调用失败:', error)
      return {
        success: false,
        error: '处理失败，请检查网络连接或 API 配置'
      }
    } finally {
      setIsProcessing(false)
    }
  }

  return {
    isProcessing,
    processImage
  }
}
