// 图片处理工具函数
import { imageStorageService, SavedImage } from '../services/imageStorageService'

export const downloadImage = async (imageUrl: string, filename: string = 'image-dream.png') => {
  try {
    const response = await fetch(imageUrl)
    const blob = await response.blob()
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('下载图片失败:', error)
    throw error
  }
}

// 请求剪贴板权限
export const requestClipboardPermission = async (): Promise<boolean> => {
  try {
    // 检查是否支持权限 API
    if (!navigator.permissions) {
      console.warn('浏览器不支持权限 API，尝试直接复制')
      return true
    }

    const permission = await navigator.permissions.query({ name: 'clipboard-write' as PermissionName })
    console.log('剪贴板权限状态:', permission.state)
    
    if (permission.state === 'granted' || permission.state === 'prompt') {
      return true
    } else if (permission.state === 'denied') {
      throw new Error('剪贴板权限被拒绝，请在浏览器设置中允许剪贴板访问')
    }
    
    return false
  } catch (error) {
    console.warn('检查剪贴板权限失败:', error)
    // 如果权限检查失败，仍然尝试复制
    return true
  }
}

// 将图片转换为 PNG 格式
const convertImageToPng = async (imageUrl: string): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      if (!ctx) {
        reject(new Error('无法创建画布上下文'))
        return
      }
      
      canvas.width = img.width
      canvas.height = img.height
      
      ctx.drawImage(img, 0, 0)
      
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('图片转换失败'))
        }
      }, 'image/png', 0.9)
    }
    
    img.onerror = () => {
      reject(new Error('图片加载失败'))
    }
    
    img.src = imageUrl
  })
}

export const copyImageToClipboard = async (imageUrl: string) => {
  try {
    // 检查浏览器是否支持 Clipboard API
    if (!navigator.clipboard) {
      throw new Error('浏览器不支持剪贴板 API，请使用现代浏览器')
    }

    // 检查是否支持 ClipboardItem
    if (!window.ClipboardItem) {
      throw new Error('浏览器不支持 ClipboardItem API，请更新浏览器版本')
    }

    // 请求剪贴板权限
    const hasPermission = await requestClipboardPermission()
    if (!hasPermission) {
      throw new Error('无法获取剪贴板权限')
    }

    console.log('开始复制图片:', imageUrl)
    
    const response = await fetch(imageUrl, {
      mode: 'cors',
      credentials: 'omit'
    })
    
    if (!response.ok) {
      throw new Error(`图片加载失败: ${response.status} ${response.statusText}`)
    }
    
    const originalBlob = await response.blob()
    console.log('原始图片 blob 信息:', {
      type: originalBlob.type,
      size: originalBlob.size
    })
    
    // 检查是否是需要转换的格式
    const needsConversion = ['image/webp', 'image/svg+xml', 'image/gif'].includes(originalBlob.type)
    
    let blob: Blob
    if (needsConversion) {
      console.log('检测到不支持的格式，转换为 PNG:', originalBlob.type)
      blob = await convertImageToPng(imageUrl)
      console.log('转换后的图片 blob 信息:', {
        type: blob.type,
        size: blob.size
      })
    } else {
      blob = originalBlob
    }
    
    // 确保 blob 类型是支持的格式
    const supportedTypes = ['image/png', 'image/jpeg']
    if (!supportedTypes.includes(blob.type)) {
      throw new Error(`转换后的图片格式仍不支持: ${blob.type}`)
    }
    
    // 创建 ClipboardItem
    const clipboardItem = new ClipboardItem({
      [blob.type]: blob
    })
    
    // 尝试复制到剪贴板
    await navigator.clipboard.write([clipboardItem])
    
    console.log('图片已成功复制到剪贴板')
  } catch (error) {
    console.error('复制图片失败:', error)
    
    // 提供更详细的错误信息
    if (error instanceof Error) {
      if (error.message.includes('权限') || error.message.includes('denied')) {
        throw new Error('无法访问剪贴板，请确保：\n1. 浏览器支持剪贴板 API\n2. 已授予剪贴板权限\n3. 在安全上下文中运行（HTTPS 或 localhost）\n4. 图片支持跨域访问')
      } else if (error.message.includes('NotAllowedError')) {
        throw new Error('剪贴板访问被拒绝，请检查浏览器权限设置')
      } else if (error.message.includes('NotSupportedError')) {
        throw new Error('当前环境不支持剪贴板操作')
      } else if (error.message.includes('Type') && error.message.includes('not supported')) {
        throw new Error('图片格式不支持，已尝试转换为 PNG 格式')
      }
    }
    
    throw error
  }
}

export const uploadImage = (): Promise<File> => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        resolve(file)
      } else {
        reject(new Error('未选择文件'))
      }
    }
    
    input.click()
  })
}

export const convertFileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      resolve(e.target?.result as string)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const resizeImage = (file: File, maxWidth: number = 1024, maxHeight: number = 1024): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      let { width, height } = img
      
      // 计算缩放比例
      const ratio = Math.min(maxWidth / width, maxHeight / height)
      if (ratio < 1) {
        width *= ratio
        height *= ratio
      }
      
      canvas.width = width
      canvas.height = height
      
      ctx?.drawImage(img, 0, 0, width, height)
      
      canvas.toBlob((blob) => {
        if (blob) {
          const resizedFile = new File([blob], file.name, {
            type: file.type,
            lastModified: Date.now()
          })
          resolve(resizedFile)
        } else {
          reject(new Error('图片处理失败'))
        }
      }, file.type, 0.9)
    }
    
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

// 保存图片到本地存储
export const saveImageToStorage = async (
  imageUrl: string, 
  options: {
    prompt?: string
    originalUrl?: string
    name?: string
    tags?: string[]
  } = {}
): Promise<SavedImage> => {
  try {
    return await imageStorageService.saveImage(imageUrl, options)
  } catch (error) {
    console.error('保存图片到本地存储失败:', error)
    throw error
  }
}

// 获取已保存的图片
export const getSavedImages = async (): Promise<SavedImage[]> => {
  try {
    return await imageStorageService.getSavedImages()
  } catch (error) {
    console.error('获取已保存图片失败:', error)
    return []
  }
}

// 删除已保存的图片
export const deleteSavedImage = async (imageId: string): Promise<boolean> => {
  try {
    return await imageStorageService.deleteImage(imageId)
  } catch (error) {
    console.error('删除已保存图片失败:', error)
    return false
  }
}

// 切换图片收藏状态
export const toggleImageFavorite = async (imageId: string): Promise<boolean> => {
  try {
    return await imageStorageService.toggleFavorite(imageId)
  } catch (error) {
    console.error('切换图片收藏状态失败:', error)
    return false
  }
}

// 更新图片信息
export const updateImageInfo = async (
  imageId: string, 
  updates: Partial<Pick<SavedImage, 'name' | 'tags' | 'prompt'>>
): Promise<boolean> => {
  try {
    return await imageStorageService.updateImage(imageId, updates)
  } catch (error) {
    console.error('更新图片信息失败:', error)
    return false
  }
}

// 获取存储统计信息
export const getStorageStats = async () => {
  try {
    return await imageStorageService.getStorageStats()
  } catch (error) {
    console.error('获取存储统计失败:', error)
    return {
      totalImages: 0,
      totalSize: 0,
      favoriteCount: 0
    }
  }
}

// 搜索已保存的图片
export const searchSavedImages = async (query: string): Promise<SavedImage[]> => {
  try {
    return await imageStorageService.searchImages(query)
  } catch (error) {
    console.error('搜索已保存图片失败:', error)
    return []
  }
}

// 清空所有已保存的图片
export const clearAllSavedImages = async (): Promise<boolean> => {
  try {
    return await imageStorageService.clearAllImages()
  } catch (error) {
    console.error('清空所有已保存图片失败:', error)
    return false
  }
}
