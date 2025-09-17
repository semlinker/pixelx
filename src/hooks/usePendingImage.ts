import { useEffect } from 'react'

export const usePendingImage = (onImageReceived: (imageUrl: string) => void) => {
  useEffect(() => {
    // 检查存储中是否有待处理的图片
    const checkPendingImage = async () => {
      try {
        const result = await chrome.storage.local.get(['pendingImageUrl', 'timestamp'])
        console.log('检查待处理图片:', result)
        if (result.pendingImageUrl && result.timestamp) {
          // 检查时间戳，如果图片是最近5秒内添加的，则处理它
          const now = Date.now()
          if (now - result.timestamp < 5000) {
            console.log('处理待处理图片:', result.pendingImageUrl)
            // 添加图片
            onImageReceived(result.pendingImageUrl)
          } else {
            console.log('图片时间戳过期，跳过处理')
          }
          // 无论是否处理，都清除存储的图片，避免重复处理
          chrome.storage.local.remove(['pendingImageUrl', 'timestamp'])
        }
      } catch (error) {
        console.error('检查待处理图片失败:', error)
      }
    }

    // 监听存储变化
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
      if (areaName === 'local' && changes.pendingImageUrl && changes.pendingImageUrl.newValue) {
        console.log('检测到新的待处理图片:', changes.pendingImageUrl.newValue)
        // 延迟一点时间，确保存储完全更新
        setTimeout(() => {
          checkPendingImage()
        }, 100)
      }
    }

    // 页面加载时检查待处理图片
    checkPendingImage()

    // 监听存储变化
    chrome.storage.onChanged.addListener(handleStorageChange)

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange)
    }
  }, [onImageReceived])
}
